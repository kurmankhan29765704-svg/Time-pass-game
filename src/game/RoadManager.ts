/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import * as THREE from 'three';
import { LANE_WIDTH } from './constants';

export class RoadManager {
  public scene: THREE.Scene;
  private roadSegments: THREE.Mesh[] = [];
  private obstacles: THREE.Group[] = [];
  private coins: THREE.Mesh[] = [];
  
  private segmentLength = 20;
  private totalSegments = 10;
  private nextZ = 0;

  constructor(scene: THREE.Scene) {
    this.scene = scene;
    this.init();
  }

  private init() {
    // Add a wide background environment plane
    const envGeo = new THREE.PlaneGeometry(200, 1000);
    const envMat = new THREE.MeshStandardMaterial({ color: 0x228b22, roughness: 1 }); // Forest green distant ground
    const env = new THREE.Mesh(envGeo, envMat);
    env.rotation.x = -Math.PI / 2;
    env.position.y = -2;
    env.position.z = -500;
    this.scene.add(env);

    for (let i = 0; i < this.totalSegments; i++) {
        this.addSegment();
    }
  }

  private addSegment() {
    const geo = new THREE.PlaneGeometry(LANE_WIDTH * 3 + 2, this.segmentLength);
    const mat = new THREE.MeshStandardMaterial({ 
        color: 0x333333,
        roughness: 0.8
    });
    const segment = new THREE.Mesh(geo, mat);
    segment.rotation.x = -Math.PI / 2;
    segment.position.z = this.nextZ - this.segmentLength / 2;
    segment.receiveShadow = true;
    
    // Add road markings
    const markingGeo = new THREE.PlaneGeometry(0.1, this.segmentLength);
    const markingMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    const line1 = new THREE.Mesh(markingGeo, markingMat);
    line1.position.set(-LANE_WIDTH/2, 0.01, 0);
    const line2 = new THREE.Mesh(markingGeo, markingMat);
    line2.position.set(LANE_WIDTH/2, 0.01, 0);
    segment.add(line1, line2);

    this.scene.add(segment);
    this.roadSegments.push(segment);

    // Don't add obstacles on the very first few segments
    if (this.nextZ < -40) {
        this.spawnContent(this.nextZ - this.segmentLength / 2);
    }

    this.nextZ -= this.segmentLength;
  }

  private spawnContent(z: number) {
    // 60% chance of obstacle
    if (Math.random() < 0.6) {
        const type = Math.random();
        const lane = Math.floor(Math.random() * 3) - 1; // -1, 0, 1
        
        if (type < 0.4) {
            // Jump obstacle (low hurdle)
            this.addObstacle('HURDLE', lane, z);
        } else if (type < 0.8) {
            // Slide obstacle (high bar)
            this.addObstacle('BAR', lane, z);
        } else {
            // Block obstacle (full wall)
            this.addObstacle('WALL', lane, z);
        }
    }

    // Spawn coins
    const coinLane = Math.floor(Math.random() * 3) - 1;
    for (let i = 0; i < 3; i++) {
        this.addCoin(coinLane, z + (i - 1) * 3);
    }
  }

  private addObstacle(type: 'HURDLE' | 'BAR' | 'WALL', lane: number, z: number) {
    const group = new THREE.Group();
    let geo, mat;

    switch (type) {
        case 'HURDLE':
            geo = new THREE.BoxGeometry(LANE_WIDTH, 0.8, 0.5);
            mat = new THREE.MeshStandardMaterial({ color: 0xff4444 });
            const hurdle = new THREE.Mesh(geo, mat);
            hurdle.position.y = 0.4;
            group.add(hurdle);
            break;
        case 'BAR':
            geo = new THREE.BoxGeometry(LANE_WIDTH, 0.3, 0.3);
            mat = new THREE.MeshStandardMaterial({ color: 0xffff00 });
            const bar = new THREE.Mesh(geo, mat);
            bar.position.y = 1.8;
            group.add(bar);
            // side posts
            const postGeo = new THREE.CylinderGeometry(0.05, 0.05, 2);
            const postL = new THREE.Mesh(postGeo, mat);
            postL.position.set(-LANE_WIDTH/2, 1, 0);
            const postR = new THREE.Mesh(postGeo, mat);
            postR.position.set(LANE_WIDTH/2, 1, 0);
            group.add(postL, postR);
            break;
        case 'WALL':
            geo = new THREE.BoxGeometry(LANE_WIDTH, 3, 0.5);
            mat = new THREE.MeshStandardMaterial({ color: 0x888888 });
            const wall = new THREE.Mesh(geo, mat);
            wall.position.y = 1.5;
            group.add(wall);
            break;
    }

    group.position.set(lane * LANE_WIDTH, 0, z);
    (group as any).obstacleType = type;
    this.scene.add(group);
    this.obstacles.push(group);
  }

  private addCoin(lane: number, z: number) {
    const geo = new THREE.CylinderGeometry(0.3, 0.3, 0.05, 16);
    const mat = new THREE.MeshStandardMaterial({ color: 0xffd700, metalness: 0.8, roughness: 0.2 });
    const coin = new THREE.Mesh(geo, mat);
    coin.rotation.x = Math.PI / 2;
    coin.position.set(lane * LANE_WIDTH, 0.8, z);
    this.scene.add(coin);
    this.coins.push(coin);
  }

  public update(playerZ: number) {
    // Recycle road
    if (playerZ < this.roadSegments[0].position.z - this.segmentLength) {
        const seg = this.roadSegments.shift()!;
        seg.position.z = this.nextZ - this.segmentLength / 2;
        this.roadSegments.push(seg);
        this.spawnContent(seg.position.z);
        this.nextZ -= this.segmentLength;
    }

    // Cleanup old obstacles and coins
    this.obstacles = this.obstacles.filter(obj => {
        if (obj.position.z > playerZ + 10) {
            this.scene.remove(obj);
            return false;
        }
        return true;
    });

    this.coins = this.coins.filter(obj => {
        // Rotate coins
        obj.rotation.z += 0.05;
        if (obj.position.z > playerZ + 10) {
            this.scene.remove(obj);
            return false;
        }
        return true;
    });
  }

  public getObstacles() { return this.obstacles; }
  public getCoins() { return this.coins; }
  
  public removeCoin(coin: THREE.Mesh) {
    this.scene.remove(coin);
    this.coins = this.coins.filter(c => c !== coin);
  }

  public reset() {
    this.roadSegments.forEach(s => this.scene.remove(s));
    this.obstacles.forEach(o => this.scene.remove(o));
    this.coins.forEach(c => this.scene.remove(c));
    this.roadSegments = [];
    this.obstacles = [];
    this.coins = [];
    this.nextZ = 0;
    this.init();
  }
}
