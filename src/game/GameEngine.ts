/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import * as THREE from 'three';
import { Player } from './Player';
import { RoadManager } from './RoadManager';
import { InputHandler } from './InputHandler';
import { INITIAL_SPEED, SPEED_INCREMENT, MAX_SPEED, GameState, CHARACTERS, CharacterConfig } from './constants';
import { audio } from './AudioManager';

export class GameEngine {
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private renderer: THREE.WebGLRenderer;
  private player!: Player;
  private roadManager!: RoadManager;
  private inputHandler!: InputHandler;

  private speed: number = INITIAL_SPEED;
  private score: number = 0;
  private coins: number = 0;
  private gameState: GameState = GameState.MENU;
  private onStateChange: (state: GameState, stats: { score: number, coins: number }) => void;

  private clock: THREE.Clock;
  private animationId: number | null = null;

  constructor(container: HTMLElement, onStateChange: (state: GameState, stats: { score: number, coins: number }) => void) {
    this.onStateChange = onStateChange;
    this.clock = new THREE.Clock();

    // Scene setup
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x87ceeb); // Sky blue
    this.scene.fog = new THREE.Fog(0x87ceeb, 20, 100);

    // Camera
    this.camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
    this.camera.position.set(0, 5, 8);
    this.camera.lookAt(0, 0, -5);

    // Renderer
    this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.shadowMap.enabled = true;
    container.appendChild(this.renderer.domElement);

    // Lighting
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
    this.scene.add(ambientLight);

    const sunLight = new THREE.DirectionalLight(0xffffff, 1);
    sunLight.position.set(5, 10, 5);
    sunLight.castShadow = true;
    sunLight.shadow.mapSize.width = 1024;
    sunLight.shadow.mapSize.height = 1024;
    this.scene.add(sunLight);

    // Managers
    this.roadManager = new RoadManager(this.scene);
    this.inputHandler = new InputHandler(this.handleSwipe.bind(this));

    window.addEventListener('resize', this.onResize.bind(this));
    
    this.initPlayer(CHARACTERS[0]);
    this.animate();
  }

  public initPlayer(config: CharacterConfig) {
    if (this.player) this.scene.remove(this.player.mesh);
    this.player = new Player(config);
    this.scene.add(this.player.mesh);
  }

  private handleSwipe(direction: string) {
    if (this.gameState !== GameState.PLAYING) return;
    
    switch (direction) {
      case 'LEFT': this.player.moveLeft(); break;
      case 'RIGHT': this.player.moveRight(); break;
      case 'UP': 
        this.player.jump(); 
        audio.playJump();
        break;
      case 'DOWN': 
        this.player.slide(); 
        audio.playSlide();
        break;
    }
  }

  private onResize() {
    this.camera.aspect = window.innerWidth / window.innerHeight;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(window.innerWidth, window.innerHeight);
  }

  public start() {
    this.gameState = GameState.PLAYING;
    this.score = 0;
    this.speed = INITIAL_SPEED;
    audio.startMusic();
    this.updateUI();
  }

  public pause() {
    this.gameState = GameState.PAUSED;
    this.updateUI();
  }

  public resume() {
    this.gameState = GameState.PLAYING;
    this.updateUI();
  }

  public reset() {
    this.gameState = GameState.MENU;
    this.score = 0;
    this.speed = INITIAL_SPEED;
    this.player.mesh.position.set(0, 0, 0);
    this.player.lane = 0;
    this.roadManager.reset();
    audio.stopMusic();
    this.updateUI();
  }

  private gameOver() {
    this.gameState = GameState.GAMEOVER;
    audio.playDeath();
    audio.stopMusic();
    this.updateUI();
  }

  private updateUI() {
    this.onStateChange(this.gameState, { score: Math.floor(this.score), coins: this.coins });
  }

  public addCoins(amount: number) {
    this.coins += amount;
    this.updateUI();
  }

  private frameCount: number = 0;

  private animate() {
    this.animationId = requestAnimationFrame(this.animate.bind(this));
    const dt = Math.min(this.clock.getDelta(), 0.1); // Cap dt to prevent huge jumps
    this.frameCount++;

    if (this.gameState === GameState.PLAYING) {
      // Move player forward
      this.player.mesh.position.z -= this.speed * dt;
      this.score += this.speed * dt * 0.1;
      this.speed = Math.min(MAX_SPEED, this.speed + SPEED_INCREMENT * dt);

      this.player.update(dt);
      this.roadManager.update(this.player.mesh.position.z);

      // Camera follow
      this.camera.position.z = this.player.mesh.position.z + 8;
      this.camera.position.x = this.player.mesh.position.x * 0.5;
      this.camera.lookAt(
        this.player.mesh.position.x,
        this.player.mesh.position.y + 2,
        this.player.mesh.position.z - 10
      );

      this.checkCollisions();
      
      // Only update React state every 5 frames to save performance
      if (this.frameCount % 5 === 0) {
        this.updateUI();
      }
    } else {
      // Menu/GameOver view
      if (this.player) {
          this.camera.lookAt(this.player.mesh.position);
      }
    }

    this.renderer.render(this.scene, this.camera);
  }

  private checkCollisions() {
    const playerBox = this.player.getBoundingBox();

    // Obstacles
    for (const obs of this.roadManager.getObstacles()) {
      const obsBox = new THREE.Box3().setFromObject(obs);
      if (playerBox.intersectsBox(obsBox)) {
        // Precise collision for slide/jump
        const type = (obs as any).obstacleType;
        if (type === 'HURDLE' && !this.player.isJumping) {
            this.gameOver();
            return;
        }
        if (type === 'BAR' && !this.player.isSliding) {
            this.gameOver();
            return;
        }
        if (type === 'WALL') {
            this.gameOver();
            return;
        }
      }
    }

    // Coins
    for (const coin of this.roadManager.getCoins()) {
      const coinBox = new THREE.Box3().setFromObject(coin);
      if (playerBox.intersectsBox(coinBox)) {
        this.roadManager.removeCoin(coin);
        this.coins += 1;
        audio.playCoin();
      }
    }
  }

  public dispose() {
    if (this.animationId) cancelAnimationFrame(this.animationId);
    audio.stopMusic();
    this.renderer.dispose();
    window.removeEventListener('resize', this.onResize);
  }
}
