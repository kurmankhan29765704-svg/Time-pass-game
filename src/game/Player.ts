/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import * as THREE from 'three';
import { LANE_WIDTH, JUMP_FORCE, GRAVITY, SLIDE_DURATION, CharacterConfig } from './constants';

export class Player {
  public mesh: THREE.Group;
  private body: THREE.Mesh;
  public lane: number = 0; // -1, 0, 1
  private targetX: number = 0;
  private yVelocity: number = 0;
  public isJumping: boolean = false;
  public isSliding: boolean = false;
  private slideStartTime: number = 0;

  constructor(config: CharacterConfig) {
    this.mesh = new THREE.Group();
    
    let geometry;
    switch (config.shape) {
      case 'cylinder':
        geometry = new THREE.CylinderGeometry(0.4, 0.4, 1.6, 16);
        break;
      case 'sphere':
        geometry = new THREE.SphereGeometry(0.5, 16, 16);
        break;
      default:
        geometry = new THREE.BoxGeometry(0.8, 1.6, 0.8);
    }

    const material = new THREE.MeshStandardMaterial({ color: config.color });
    this.body = new THREE.Mesh(geometry, material);
    this.body.position.y = 0.8; // Stand on floor
    this.body.castShadow = true;
    this.mesh.add(this.body);

    // Decorative eyes
    const eyeGeo = new THREE.BoxGeometry(0.2, 0.2, 0.1);
    const eyeMat = new THREE.MeshBasicMaterial({ color: 0x000000 });
    const eyeL = new THREE.Mesh(eyeGeo, eyeMat);
    eyeL.position.set(-0.2, 1.25, 0.4);
    const eyeR = new THREE.Mesh(eyeGeo, eyeMat);
    eyeR.position.set(0.2, 1.25, 0.4);
    this.mesh.add(eyeL, eyeR);
  }

  public update(dt: number) {
    // Smoothed lane change
    this.targetX = this.lane * LANE_WIDTH;
    this.mesh.position.x += (this.targetX - this.mesh.position.x) * 15 * dt;

    // Jump Physics
    if (this.isJumping) {
      this.yVelocity -= GRAVITY * dt;
      this.mesh.position.y += this.yVelocity * dt;

      if (this.mesh.position.y <= 0) {
        this.mesh.position.y = 0;
        this.isJumping = false;
        this.yVelocity = 0;
      }
    }

    // Slide Logic
    if (this.isSliding) {
      const elapsed = Date.now() - this.slideStartTime;
      if (elapsed > SLIDE_DURATION) {
        this.isSliding = false;
        this.body.scale.y = 1;
        this.body.position.y = 0.8;
      }
    }

    // Running animation (tilt)
    if (!this.isJumping && !this.isSliding) {
      this.mesh.rotation.z = Math.sin(Date.now() * 0.01) * 0.05;
      this.body.position.y = 0.8 + Math.abs(Math.sin(Date.now() * 0.015)) * 0.1;
    }
  }

  public moveLeft() {
    if (this.lane > -1) this.lane--;
  }

  public moveRight() {
    if (this.lane < 1) this.lane++;
  }

  public jump() {
    if (!this.isJumping) {
      this.isJumping = true;
      this.yVelocity = JUMP_FORCE;
      this.isSliding = false; // Cancel slide
      this.body.scale.y = 1;
      this.body.position.y = 0.8;
    }
  }

  public slide() {
    if (!this.isSliding && !this.isJumping) {
      this.isSliding = true;
      this.slideStartTime = Date.now();
      this.body.scale.y = 0.5;
      this.body.position.y = 0.4;
    }
  }

  public getBoundingBox(): THREE.Box3 {
    return new THREE.Box3().setFromObject(this.mesh);
  }
}
