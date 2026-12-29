(function () {
  function forwardVec(yaw) {
    return [Math.sin(yaw), 0, -Math.cos(yaw)];
  }
  function rightVec(yaw) {
    return [Math.cos(yaw), 0, Math.sin(yaw)];
  }

  class TrackSegment {
    constructor(id, startPos, yaw, type) {
      this.id = id;
      this.start = [startPos[0], startPos[1], startPos[2]];
      this.yaw = yaw;
      this.fwd = forwardVec(yaw);
      this.rgt = rightVec(yaw);
      this.type = type; // 'backrooms' | 'straight' | 'narrow1' | 'narrow2' | 'narrow3' | 'fork' | 'void'

      if (type === 'fork') {
        this.length = 18.0;
        this.halfWidth = 5.8;
        this.height = 4.5;
      } else if (type === 'backrooms') {
        this.length = 30.0;
        this.halfWidth = 7.4;
        this.height = 4.6;
      } else if (type === 'hell') {
        this.length = 30.0;
        this.halfWidth = 6.2;
        this.height = 4.8;
      } else if (type === 'narrow1') {
        this.length = 22.0;
        this.halfWidth = 1.65;
        this.height = 4.0;
      } else if (type === 'narrow2') {
        this.length = 24.0;
        this.halfWidth = 5.2;
        this.height = 4.2;
        this.subLanes = [-2.55, 2.55];
        this.subHalfWidth = 1.75;
      } else if (type === 'narrow3') {
        this.length = 24.0;
        this.halfWidth = 5.4;
        this.height = 4.2;
        this.subLanes = [-3.45, 0, 3.45];
        this.subHalfWidth = 1.25;
      } else if (type === 'void') {
        this.length = 20.0;
        this.halfWidth = 5.8;
        this.height = 4.5;
      } else {
        // 'straight' wide corridor
        this.length = 28.0;
        this.halfWidth = 5.2;
        this.height = 4.4;
      }

      this.obstacles = [];
      this.monsters = [];
      this.items = [];
      this.pillars = []; // Backrooms / Hell decorative pillars
      this.lavaHazards = []; // Hell lava pools, ceiling drops, waterfalls, wall spills

      this.next = null;
      this.branches = null;
      this.distorted = false;
    }

    localToWorld(s, u, y = 0) {
      return [
        this.start[0] + this.fwd[0] * s + this.rgt[0] * u,
        this.start[1] + y,
        this.start[2] + this.fwd[2] * s + this.rgt[2] * u
      ];
    }

    worldToLocal(wx, wz) {
      const dx = wx - this.start[0];
      const dz = wz - this.start[2];
      return {
        s: dx * this.fwd[0] + dz * this.fwd[2],
        u: dx * this.rgt[0] + dz * this.rgt[2]
      };
    }

    getLaneCenters() {
      if (this.type === 'narrow1') return [0];
      if (this.type === 'narrow2') return [-2.55, 2.55];
      if (this.type === 'narrow3') return [-3.45, 0, 3.45];
      if (this.type === 'backrooms') return [-4.8, -1.6, 1.6, 4.8];
      if (this.type === 'hell') return [-4.0, -1.35, 1.35, 4.0];
      return [-3.2, 0, 3.2];
    }
  }

  class TrackManager {
    constructor() {
      this.nextId = 1;
      this.nextEntityId = 1;
      this.rootSeg = null;
    }

    reset() {
      this.nextId = 1;
      this.nextEntityId = 1;
      this.rootSeg = new TrackSegment(this.nextId++, [0, 0, 0], 0, 'backrooms');
      this.rootSeg.length = 26;
      // Clean introductory Backrooms pillars
      this.rootSeg.pillars.push({ s: 14, u: -3.2 }, { s: 14, u: 3.2 });
      this.ensureAhead(this.rootSeg, 0, 6);
      return this.rootSeg;
    }

    _pickSegmentType(prevType) {
      const r = Math.random();
      if (prevType !== 'fork' && r < 0.23) return 'fork';
      if (r < 0.46) return 'backrooms';
      if (r < 0.69) return 'hell';
      if (r < 0.80) return 'straight';
      if (r < 0.88) return 'narrow1';
      if (r < 0.94) return 'narrow2';
      return 'narrow3';
    }

    _createChildSegment(parentSeg, dir, elapsed, forceVoid = false) {
      let startPos, yaw;
      if (parentSeg.type === 'fork') {
        const jx = parentSeg.start[0] + parentSeg.fwd[0] * 12.2;
        const jz = parentSeg.start[2] + parentSeg.fwd[2] * 12.2;
        if (dir === 'straight') {
          startPos = [jx + parentSeg.fwd[0] * 5.8, 0, jz + parentSeg.fwd[2] * 5.8];
          yaw = parentSeg.yaw;
        } else if (dir === 'left') {
          startPos = [jx - parentSeg.rgt[0] * 5.8, 0, jz - parentSeg.rgt[2] * 5.8];
          yaw = parentSeg.yaw - Math.PI / 2;
        } else {
          startPos = [jx + parentSeg.rgt[0] * 5.8, 0, jz + parentSeg.rgt[2] * 5.8];
          yaw = parentSeg.yaw + Math.PI / 2;
        }
      } else {
        startPos = parentSeg.localToWorld(parentSeg.length, 0, 0);
        yaw = parentSeg.yaw;
      }

      const type = forceVoid ? 'void' : this._pickSegmentType(parentSeg.type);
      const seg = new TrackSegment(this.nextId++, startPos, yaw, type);
      if (type !== 'void') {
        this._populateSegment(seg, elapsed);
      }
      return seg;
    }

    _populateSegment(seg, elapsed) {
      if (seg.type === 'fork') {
        const configs = [
          ['left', 'straight'],
          ['right', 'straight'],
          ['left', 'right'],
          ['left', 'straight', 'right']
        ];
        const chosen = configs[Math.floor(Math.random() * configs.length)];
        seg.branches = {};
        chosen.forEach((d) => {
          seg.branches[d] = null;
        });

        // Occasionally add the 3rd direction as an empty Unloaded Void path
        if (chosen.length === 2 && Math.random() < 0.42) {
          const allDirs = ['left', 'straight', 'right'];
          const missing = allDirs.find((d) => !chosen.includes(d));
          if (missing) {
            seg.voidDir = missing;
            seg.branches[missing] = null;
          }
        }

        if (Math.random() < this._itemSpawnChance(elapsed) * 0.7) {
          seg.items.push({
            id: this.nextEntityId++,
            kind: this._pickItemKind(),
            s: 4.5,
            u: (Math.random() - 0.5) * 4.0,
            alive: true,
            bobPhase: Math.random() * Math.PI * 2
          });
        }
        return;
      }

      // Backrooms wide hall pillars
      if (seg.type === 'backrooms') {
        [9.5, 20.5].forEach((ps) => {
          const offset = (Math.random() < 0.5 ? 2.8 : 3.4);
          seg.pillars.push({ s: ps, u: -offset }, { s: ps, u: offset });
        });
      }

      // Hell map hazards & volcanic pillars
      const difficulty = Math.min(1.0, elapsed / 150);
      const lanes = seg.getLaneCenters();

      if (seg.type === 'hell') {
        // Dark volcanic pillars near outer sides
        [10.0, 21.0].forEach((ps) => {
          seg.pillars.push({ s: ps, u: -4.8 }, { s: ps, u: 4.8 });
        });

        // Spawn 2-3 lava hazards across the 30m hell corridor (leaving safe lanes!)
        const lavaRows = [7.5, 15.5, 23.5];
        lavaRows.forEach((lS, idx) => {
          const roll = Math.random();
          if (idx === 1 && roll < 0.36) {
            // Ceiling-to-floor continuous lava waterfall curtain (shootable spout or dodge sideways!)
            const laneU = lanes[1 + Math.floor(Math.random() * 2)]; // center-ish lane
            seg.lavaHazards.push({
              id: this.nextEntityId++,
              kind: 'lavaCurtain',
              s: lS,
              u: laneU,
              width: 1.9,
              len: 1.5,
              alive: true
            });
          } else if (roll < 0.66) {
            // Telegraphed ceiling magma sac that pours & splashes when player nears!
            const laneU = lanes[Math.floor(Math.random() * lanes.length)];
            seg.lavaHazards.push({
              id: this.nextEntityId++,
              kind: 'lavaDrop',
              s: lS,
              u: laneU,
              width: 2.1,
              len: 2.1,
              state: 'waiting', // 'waiting' -> 'falling' -> 'splashed'
              fallProg: 0,
              splashRadius: 1.1,
              alive: true
            });
          } else if (roll < 0.85) {
            // Wall-to-floor pouring lava spill expanding inward from left or right wall
            const side = Math.random() < 0.5 ? -1 : 1;
            seg.lavaHazards.push({
              id: this.nextEntityId++,
              kind: 'lavaWallSpill',
              s: lS,
              u: side * seg.halfWidth,
              side,
              spreadWidth: 1.8,
              maxSpread: 3.4,
              len: 3.2,
              alive: true
            });
          } else {
            // Classic floor bubbling lava pool
            const laneU = lanes[Math.floor(Math.random() * lanes.length)];
            seg.lavaHazards.push({
              id: this.nextEntityId++,
              kind: 'lavaPool',
              s: lS,
              u: laneU,
              width: 2.5,
              len: 3.4,
              alive: true
            });
          }
        });
      }

      const rowPositions = seg.length >= 26 ? [9.5, 20.0] : [8.5, 17.0];
      rowPositions.forEach((sPos) => {
        // Hell segments keep physical obstacle density lighter so lava hazards shine
        const skipChance = seg.type === 'hell' ? 0.55 : (0.88 - difficulty * 0.08);
        if (Math.random() > skipChance) return;

        if (seg.type === 'narrow1') {
          const kinds = ['pit', 'rockRoot', 'slideBarrier'];
          const kind = kinds[Math.floor(Math.random() * kinds.length)];
          seg.obstacles.push({
            id: this.nextEntityId++,
            kind,
            s: sPos,
            u: 0,
            width: kind === 'pit' ? 3.1 : 2.0,
            len: kind === 'pit' ? 2.6 : 1.0,
            alive: true
          });
        } else {
          const maxSpawn = (seg.type === 'backrooms' || seg.type === 'hell') ? 2 : 2;
          const numToSpawn = Math.min(lanes.length - 1, Math.random() < (0.5 + difficulty * 0.25) ? maxSpawn : 1);
          const shuffled = [...lanes].sort(() => Math.random() - 0.5);
          for (let i = 0; i < numToSpawn; i++) {
            const laneU = shuffled[i];
            const kinds = ['pit', 'rockRoot', 'slideBarrier'];
            const kind = kinds[Math.floor(Math.random() * kinds.length)];
            seg.obstacles.push({
              id: this.nextEntityId++,
              kind,
              s: sPos + (i * 0.35),
              u: laneU,
              width: kind === 'pit' ? 2.2 : 1.8,
              len: kind === 'pit' ? 2.6 : 1.0,
              alive: true
            });
          }
        }
      });

      // Obstacle Monsters (Demon ONLY in Hell, Agent ONLY in Backrooms!)
      const monsterChance = (seg.type === 'hell' || seg.type === 'backrooms')
        ? (0.74 + difficulty * 0.2)
        : (0.46 + difficulty * 0.34);
      if (Math.random() < monsterChance) {
        let kind;
        if (seg.type === 'hell') {
          kind = Math.random() < 0.76 ? 'demon' : ['screamer', 'crawler', 'stalker'][Math.floor(Math.random() * 3)];
        } else if (seg.type === 'backrooms') {
          kind = Math.random() < 0.72 ? 'agent' : ['screamer', 'crawler', 'stalker'][Math.floor(Math.random() * 3)];
        } else {
          const mKinds = ['screamer', 'crawler', 'stalker'];
          kind = mKinds[Math.floor(Math.random() * mKinds.length)];
        }
        const laneU = lanes[Math.floor(Math.random() * lanes.length)];
        const mS = 14.0 + (Math.random() - 0.5) * 3.5;
        seg.monsters.push({
          id: this.nextEntityId++,
          kind,
          hp: kind === 'demon' ? 2 : 1,
          hitFlash: 0,
          s: mS,
          u: laneU,
          baseU: laneU,
          phase: Math.random() * Math.PI * 2,
          alive: true
        });
      }

      // Items (gradually rarer as time increases)
      if (Math.random() < this._itemSpawnChance(elapsed)) {
        const laneU = lanes[Math.floor(Math.random() * lanes.length)];
        const iS = 5.0 + Math.random() * (seg.length - 10.0);
        const inPit = seg.obstacles.some(
          (o) => o.kind === 'pit' && Math.abs(o.s - iS) < 2.2 && Math.abs(o.u - laneU) < 1.5
        );
        if (!inPit) {
          seg.items.push({
            id: this.nextEntityId++,
            kind: this._pickItemKind(),
            s: iS,
            u: laneU,
            alive: true,
            bobPhase: Math.random() * Math.PI * 2
          });
        }
      }
    }

    _itemSpawnChance(elapsed) {
      return Math.max(0.28, 0.78 - elapsed * 0.0022);
    }

    _pickItemKind() {
      const weights = [
        { kind: 'stamina', w: 24 },
        { kind: 'heart', w: 18 },
        { kind: 'pistol', w: 18 },
        { kind: 'shield', w: 13 },
        { kind: 'ice', w: 12 },
        { kind: 'clock', w: 10 },
        { kind: 'bazooka', w: 5 }
      ];
      const total = weights.reduce((acc, x) => acc + x.w, 0);
      let r = Math.random() * total;
      for (const item of weights) {
        r -= item.w;
        if (r <= 0) return item.kind;
      }
      return 'stamina';
    }

    ensureAhead(seg, elapsed, depth = 6) {
      if (!seg || depth <= 0 || seg.type === 'void') return;
      if (seg.type === 'fork') {
        for (const dir of Object.keys(seg.branches)) {
          if (!seg.branches[dir]) {
            const isVoid = seg.voidDir === dir;
            seg.branches[dir] = this._createChildSegment(seg, dir, elapsed, isVoid);
          }
          this.ensureAhead(seg.branches[dir], elapsed, depth - 1);
        }
      } else {
        if (!seg.next) {
          seg.next = this._createChildSegment(seg, 'straight', elapsed, false);
        }
        this.ensureAhead(seg.next, elapsed, depth - 1);
      }
    }

    distortAhead(currentSeg) {
      let target = currentSeg.type === 'fork'
        ? Object.values(currentSeg.branches).find((b) => b && b.type !== 'void')
        : currentSeg.next;
      if (!target || target.type === 'void') return false;
      if (target.type === 'fork' && target.branches) {
        target = Object.values(target.branches).find((b) => b && b.type !== 'void') || target;
      }

      target.distorted = true;
      if ((target.type === 'straight' || target.type === 'backrooms') && Math.random() < 0.55) {
        target.type = Math.random() < 0.5 ? 'narrow1' : 'narrow2';
        target.halfWidth = target.type === 'narrow1' ? 1.65 : 5.2;
        if (target.type === 'narrow2') {
          target.subLanes = [-2.55, 2.55];
          target.subHalfWidth = 1.75;
        } else {
          target.pillars = [];
          target.obstacles.forEach((o) => { o.u = 0; });
          target.items.forEach((it) => { it.u = 0; });
          target.monsters.forEach((m) => { m.u = 0; m.baseU = 0; });
        }
      } else {
        const lanes = target.getLaneCenters();
        const laneU = lanes[Math.floor(Math.random() * lanes.length)];
        target.obstacles.push({
          id: this.nextEntityId++,
          kind: Math.random() < 0.5 ? 'rockRoot' : 'slideBarrier',
          s: 14.0,
          u: laneU,
          width: 1.8,
          len: 1.0,
          alive: true
        });
      }
      return true;
    }

    collectVisibleSegments(startSeg, maxDepth = 6) {
      const list = [];
      const visited = new Set();
      const dfs = (seg, d) => {
        if (!seg || d < 0 || visited.has(seg.id)) return;
        visited.add(seg.id);
        list.push(seg);
        if (seg.type === 'fork' && seg.branches) {
          for (const b of Object.values(seg.branches)) {
            dfs(b, d - 1);
          }
        } else if (seg.next) {
          dfs(seg.next, d - 1);
        }
      };
      dfs(startSeg, maxDepth);
      return list;
    }

    _drawYellowArrow(engine, seg, baseS, baseU, arrowYawLocal, length = 3.0) {
      // Draw bright glowing yellow shaft + chevron arrowhead on floor
      const ry = -seg.yaw + arrowYawLocal;
      const fwdX = Math.sin(seg.yaw - arrowYawLocal);
      const fwdZ = -Math.cos(seg.yaw - arrowYawLocal);
      const rgtX = Math.cos(seg.yaw - arrowYawLocal);
      const rgtZ = Math.sin(seg.yaw - arrowYawLocal);

      const centerW = seg.localToWorld(baseS, baseU, 0.035);
      // Shaft
      engine.drawBox(centerW[0], 0.035, centerW[2], 0.34, 0.04, length, ry, [1.0, 0.88, 0.14], 0.95, false);

      // Arrowhead wings
      const tipDist = length * 0.5 + 0.15;
      const tx = centerW[0] + fwdX * tipDist;
      const tz = centerW[2] + fwdZ * tipDist;
      const leftWingX = tx - fwdX * 0.55 - rgtX * 0.42;
      const leftWingZ = tz - fwdZ * 0.55 - rgtZ * 0.42;
      const rightWingX = tx - fwdX * 0.55 + rgtX * 0.42;
      const rightWingZ = tz - fwdZ * 0.55 + rgtZ * 0.42;

      engine.drawBox(leftWingX, 0.038, leftWingZ, 0.28, 0.04, 1.3, ry - 0.68, [1.0, 0.9, 0.18], 1.0, false);
      engine.drawBox(rightWingX, 0.038, rightWingZ, 0.28, 0.04, 1.3, ry + 0.68, [1.0, 0.9, 0.18], 1.0, false);
    }

    _drawDoorFrame(engine, seg, side, childSeg) {
      // Seals any difference between fork junction opening (halfWidth=5.8) and narrower child corridor
      if (!childSeg) return;
      const childHW = childSeg.halfWidth;
      if (childHW >= seg.halfWidth - 0.1) return;
      const jambW = seg.halfWidth - childHW;
      const H = seg.height;
      const ry = -seg.yaw;
      const wallCol = [0.22, 0.19, 0.18];

      if (side === 'straight') {
        const lPos = seg.localToWorld(seg.length, -(childHW + jambW / 2), H / 2);
        const rPos = seg.localToWorld(seg.length, +(childHW + jambW / 2), H / 2);
        engine.drawBox(lPos[0], lPos[1], lPos[2], jambW, H, 0.42, ry, wallCol, 0, true);
        engine.drawBox(rPos[0], rPos[1], rPos[2], jambW, H, 0.42, ry, wallCol, 0, true);
      } else if (side === 'left') {
        const sPos1 = seg.localToWorld(12.2 - (childHW + jambW / 2), -seg.halfWidth, H / 2);
        const sPos2 = seg.localToWorld(12.2 + (childHW + jambW / 2), -seg.halfWidth, H / 2);
        engine.drawBox(sPos1[0], sPos1[1], sPos1[2], 0.42, H, jambW, ry, wallCol, 0, true);
        engine.drawBox(sPos2[0], sPos2[1], sPos2[2], 0.42, H, jambW, ry, wallCol, 0, true);
      } else if (side === 'right') {
        const sPos1 = seg.localToWorld(12.2 - (childHW + jambW / 2), seg.halfWidth, H / 2);
        const sPos2 = seg.localToWorld(12.2 + (childHW + jambW / 2), seg.halfWidth, H / 2);
        engine.drawBox(sPos1[0], sPos1[1], sPos1[2], 0.42, H, jambW, ry, wallCol, 0, true);
        engine.drawBox(sPos2[0], sPos2[1], sPos2[2], 0.42, H, jambW, ry, wallCol, 0, true);
      }
    }

    collectLavaLights(visibleSegs, playerWx, playerWz, time) {
      const candidates = [];
      for (const seg of visibleSegs) {
        if (!seg.lavaHazards || seg.lavaHazards.length === 0) continue;
        for (const lh of seg.lavaHazards) {
          if (!lh.alive) continue;
          const wPos = seg.localToWorld(lh.s, lh.kind === 'lavaWallSpill' ? lh.side * (seg.halfWidth - 1.2) : lh.u, lh.kind === 'lavaDrop' && lh.state === 'waiting' ? seg.height - 0.8 : 0.8);
          const d2 = (wPos[0] - playerWx) ** 2 + (wPos[2] - playerWz) ** 2;
          const pulse = 1.0 + Math.sin(time * 7 + lh.id) * 0.18;
          const intensity = (lh.kind === 'lavaCurtain' ? 1.55 : 1.2) * pulse;
          candidates.push({ d2, vec: [wPos[0], wPos[1], wPos[2], intensity] });
        }
      }
      candidates.sort((a, b) => a.d2 - b.d2);
      return candidates.slice(0, 4).map((c) => c.vec);
    }

    renderSegment(engine, seg, time) {
      // Void / Unloaded Path: completely empty abyss (instant game over on entry!)
      if (seg.type === 'void') {
        return;
      }

      const H = seg.height;
      const hw = seg.halfWidth;
      const ry = -seg.yaw;

      const isBackrooms = seg.type === 'backrooms';
      const isHell = seg.type === 'hell';
      const floorCol = seg.distorted
        ? [0.16, 0.1, 0.18]
        : (isHell ? [0.11, 0.04, 0.04] : (isBackrooms ? [0.24, 0.21, 0.13] : [0.14, 0.13, 0.16]));
      const wallCol = seg.distorted
        ? [0.22, 0.11, 0.2]
        : (isHell ? [0.22, 0.05, 0.05] : (isBackrooms ? [0.35, 0.32, 0.2] : [0.2, 0.18, 0.22]));
      const ceilCol = isHell ? [0.08, 0.03, 0.03] : (isBackrooms ? [0.2, 0.19, 0.14] : [0.09, 0.08, 0.11]);

      // 1. Floor (with real abyss cutouts for Pits)
      const pits = seg.obstacles.filter((o) => o.kind === 'pit' && o.alive);
      if (pits.length === 0) {
        const c = seg.localToWorld(seg.length / 2, 0, -0.15);
        engine.drawBox(c[0], c[1], c[2], hw * 2, 0.3, seg.length, ry, floorCol, 0, true);
      } else {
        const sortedPits = [...pits].sort((a, b) => a.s - b.s);
        let curS = 0;
        for (const p of sortedPits) {
          const pStart = Math.max(curS, p.s - p.len / 2);
          const pEnd = Math.min(seg.length, p.s + p.len / 2);
          if (pStart > curS + 0.05) {
            const stripLen = pStart - curS;
            const c = seg.localToWorld(curS + stripLen / 2, 0, -0.15);
            engine.drawBox(c[0], c[1], c[2], hw * 2, 0.3, stripLen, ry, floorCol, 0, true);
          }
          const pLen = pEnd - pStart;
          if (pLen > 0.05) {
            const leftEdge = p.u - p.width / 2;
            const rightEdge = p.u + p.width / 2;
            if (leftEdge > -hw + 0.1) {
              const lw = leftEdge - (-hw);
              const lc = seg.localToWorld(pStart + pLen / 2, -hw + lw / 2, -0.15);
              engine.drawBox(lc[0], lc[1], lc[2], lw, 0.3, pLen, ry, floorCol, 0, true);
            }
            if (rightEdge < hw - 0.1) {
              const rw = hw - rightEdge;
              const rc = seg.localToWorld(pStart + pLen / 2, hw - rw / 2, -0.15);
              engine.drawBox(rc[0], rc[1], rc[2], rw, 0.3, pLen, ry, floorCol, 0, true);
            }
            const pitCenter = seg.localToWorld(pStart + pLen / 2, p.u, -2.5);
            engine.drawBox(pitCenter[0], -2.6, pitCenter[2], p.width, 0.2, pLen, ry, [0.02, 0.0, 0.03], 0, false);
            const rimF = seg.localToWorld(pStart, p.u, 0.02);
            const rimB = seg.localToWorld(pEnd, p.u, 0.02);
            engine.drawBox(rimF[0], 0.02, rimF[2], p.width, 0.06, 0.16, ry, [0.75, 0.14, 0.16], 0.45, false);
            engine.drawBox(rimB[0], 0.02, rimB[2], p.width, 0.06, 0.16, ry, [0.75, 0.14, 0.16], 0.45, false);
          }
          curS = Math.max(curS, pEnd);
        }
        if (curS < seg.length - 0.05) {
          const rem = seg.length - curS;
          const c = seg.localToWorld(curS + rem / 2, 0, -0.15);
          engine.drawBox(c[0], c[1], c[2], hw * 2, 0.3, rem, ry, floorCol, 0, true);
        }
      }

      // 2. Ceiling (+ Backrooms flickering fluorescent light panels)
      {
        const c = seg.localToWorld(seg.length / 2, 0, H + 0.15);
        engine.drawBox(c[0], c[1], c[2], hw * 2 + 0.4, 0.3, seg.length, ry, ceilCol, 0, true);
        if (isBackrooms) {
          for (let ls = 5; ls < seg.length; ls += 10) {
            const flk = Math.sin(time * 13 + seg.id * 5 + ls) > -0.75 ? 0.65 : 0.12;
            const lp1 = seg.localToWorld(ls, -3.0, H - 0.02);
            const lp2 = seg.localToWorld(ls, 3.0, H - 0.02);
            engine.drawBox(lp1[0], lp1[1], lp1[2], 1.5, 0.06, 2.2, ry, [0.95, 0.94, 0.72], flk, false);
            engine.drawBox(lp2[0], lp2[1], lp2[2], 1.5, 0.06, 2.2, ry, [0.95, 0.94, 0.72], flk, false);
          }
        }
      }

      // 3. Side Walls & Special Geometry
      if (seg.type !== 'fork') {
        const wl = seg.localToWorld(seg.length / 2, -hw - 0.2, H / 2);
        const wr = seg.localToWorld(seg.length / 2, hw + 0.2, H / 2);
        engine.drawBox(wl[0], wl[1], wl[2], 0.4, H, seg.length, ry, wallCol, 0, true);
        engine.drawBox(wr[0], wr[1], wr[2], 0.4, H, seg.length, ry, wallCol, 0, true);

        // Pillars & wall emergency lights
        for (let ps = 4; ps < seg.length; ps += 9) {
          const pl = seg.localToWorld(ps, -hw + 0.12, H / 2);
          const pr = seg.localToWorld(ps, hw - 0.12, H / 2);
          engine.drawBox(pl[0], pl[1], pl[2], 0.32, H, 0.38, ry, wallCol, 0, true);
          engine.drawBox(pr[0], pr[1], pr[2], 0.32, H, 0.38, ry, wallCol, 0, true);

          if (!isBackrooms) {
            const flicker = Math.sin(time * 9.0 + seg.id * 3 + ps) > -0.65 ? 0.75 : 0.1;
            const lp = seg.localToWorld(ps, (ps % 18 === 4 ? -hw + 0.24 : hw - 0.24), H - 0.85);
            const lCol = isHell ? [1.0, 0.32, 0.06] : [0.95, 0.22, 0.16];
            engine.drawBox(lp[0], lp[1], lp[2], 0.14, isHell ? 1.8 : 0.22, 0.18, ry, lCol, isHell ? 0.95 : flicker, false);
          }
        }

        // Backrooms / Hell scattered interior pillars
        for (const pil of seg.pillars) {
          const pp = seg.localToWorld(pil.s, pil.u, H / 2);
          const pCol = isHell ? [0.16, 0.05, 0.05] : [0.32, 0.29, 0.18];
          engine.drawBox(pp[0], pp[1], pp[2], 1.15, H, 1.15, ry, pCol, 0, true);
          if (isHell) {
            // Glowing magma vein band around hell pillar
            const vp = seg.localToWorld(pil.s, pil.u, 1.3);
            engine.drawBox(vp[0], vp[1], vp[2], 1.2, 0.16, 1.2, ry, [1.0, 0.32, 0.05], 0.9, false);
          }
        }

        // Narrow 2-lane / 3-lane physical dividing walls
        if (seg.type === 'narrow2') {
          const div = seg.localToWorld(seg.length / 2, 0, H / 2);
          engine.drawBox(div[0], div[1], div[2], 0.65, H, seg.length - 3.0, ry, [0.18, 0.15, 0.2], 0, true);
        } else if (seg.type === 'narrow3') {
          [-1.72, 1.72].forEach((du) => {
            const div = seg.localToWorld(seg.length / 2, du, H / 2);
            engine.drawBox(div[0], div[1], div[2], 0.55, H, seg.length - 3.0, ry, [0.18, 0.15, 0.2], 0, true);
          });
        }

        // Abyss drop-off ledge warning when next segment is narrower than current segment!
        if (seg.next && seg.next.halfWidth < hw - 0.2) {
          const gapW = hw - seg.next.halfWidth;
          const lEdge = seg.localToWorld(seg.length - 0.1, -(seg.next.halfWidth + gapW / 2), 0.03);
          const rEdge = seg.localToWorld(seg.length - 0.1, +(seg.next.halfWidth + gapW / 2), 0.03);
          engine.drawBox(lEdge[0], 0.03, lEdge[2], gapW, 0.05, 0.22, ry, [0.85, 0.16, 0.18], 0.65, false);
          engine.drawBox(rEdge[0], 0.03, rEdge[2], gapW, 0.05, 0.22, ry, [0.85, 0.16, 0.18], 0.65, false);
        }
      } else {
        // FORK SEGMENT (s = 0..6.4 entry, s = 6.4..18.0 junction room)
        const wl1 = seg.localToWorld(3.2, -hw - 0.2, H / 2);
        const wr1 = seg.localToWorld(3.2, hw + 0.2, H / 2);
        engine.drawBox(wl1[0], wl1[1], wl1[2], 0.4, H, 6.4, ry, wallCol, 0, true);
        engine.drawBox(wr1[0], wr1[1], wr1[2], 0.4, H, 6.4, ry, wallCol, 0, true);

        // Bright yellow main leading line into junction center
        const mainLine = seg.localToWorld(5.8, 0, 0.032);
        engine.drawBox(mainLine[0], 0.032, mainLine[2], 0.34, 0.04, 8.2, ry, [1.0, 0.86, 0.12], 0.92, false);

        // Left wall or doorway
        if (!('left' in seg.branches)) {
          const wl2 = seg.localToWorld(12.2, -hw - 0.2, H / 2);
          engine.drawBox(wl2[0], wl2[1], wl2[2], 0.4, H, 11.6, ry, wallCol, 0, true);
        } else {
          this._drawDoorFrame(engine, seg, 'left', seg.branches.left);
          if (seg.voidDir !== 'left') {
            this._drawYellowArrow(engine, seg, 12.2, -2.9, Math.PI / 2, 3.2);
          }
        }

        // Right wall or doorway
        if (!('right' in seg.branches)) {
          const wr2 = seg.localToWorld(12.2, hw + 0.2, H / 2);
          engine.drawBox(wr2[0], wr2[1], wr2[2], 0.4, H, 11.6, ry, wallCol, 0, true);
        } else {
          this._drawDoorFrame(engine, seg, 'right', seg.branches.right);
          if (seg.voidDir !== 'right') {
            this._drawYellowArrow(engine, seg, 12.2, 2.9, -Math.PI / 2, 3.2);
          }
        }

        // Straight wall or doorway
        if (!('straight' in seg.branches)) {
          const wf = seg.localToWorld(18.2, 0, H / 2);
          engine.drawBox(wf[0], wf[1], wf[2], hw * 2 + 0.6, H, 0.4, ry, wallCol, 0, true);
          const warn = seg.localToWorld(17.95, 0, 1.9);
          engine.drawBox(warn[0], warn[1], warn[2], 2.6, 0.24, 0.08, ry, [0.9, 0.15, 0.18], 0.85, false, 0, 0.45);
          engine.drawBox(warn[0], warn[1], warn[2], 2.6, 0.24, 0.08, ry, [0.9, 0.15, 0.18], 0.85, false, 0, -0.45);
        } else {
          this._drawDoorFrame(engine, seg, 'straight', seg.branches.straight);
          if (seg.voidDir !== 'straight') {
            this._drawYellowArrow(engine, seg, 13.6, 0, 0, 3.4);
          }
        }
      }

      // 4. Obstacles (rockRoot & slideBarrier)
      for (const o of seg.obstacles) {
        if (!o.alive || o.kind === 'pit') continue;
        const pos = seg.localToWorld(o.s, o.u, 0);
        const mesh = o.kind === 'rockRoot' ? engine.meshes.rockRoot : engine.meshes.slideBarrier;
        engine.drawMesh(mesh, pos[0], pos[1], pos[2], 0, ry, 0, 1.08, 1.08, 1.08, [1, 1, 1], 0, true);
      }

      // 4b. Hell Lava Hazards (Pool, Waterfall Curtain, Telegraphed Ceiling Drop, Wall Spill)
      if (seg.lavaHazards && seg.lavaHazards.length > 0) {
        const pulse = 0.85 + 0.25 * Math.sin(time * 6.5 + seg.id);
        for (const lh of seg.lavaHazards) {
          if (!lh.alive) continue;
          if (lh.kind === 'lavaPool') {
            const p = seg.localToWorld(lh.s, lh.u, 0.03);
            engine.drawBox(p[0], 0.03, p[2], lh.width, 0.07, lh.len, ry, [1.0, 0.26, 0.04], 1.05 * pulse, false);
            engine.drawBox(p[0], 0.05, p[2], lh.width * 0.58, 0.05, lh.len * 0.62, ry, [1.0, 0.72, 0.14], 1.25, false);
          } else if (lh.kind === 'lavaCurtain') {
            // Glowing magma ceiling spout
            const sp = seg.localToWorld(lh.s, lh.u, H - 0.25);
            engine.drawBox(sp[0], sp[1], sp[2], lh.width + 0.5, 0.45, lh.len + 0.4, ry, [0.24, 0.06, 0.05], 0.2, false);
            // Continuous pouring molten lava stream from ceiling to floor
            const colPos = seg.localToWorld(lh.s, lh.u, H / 2);
            engine.drawBox(colPos[0], colPos[1], colPos[2], lh.width * 0.76, H, lh.len * 0.55, ry, [1.0, 0.28, 0.04], 1.1 * pulse, false);
            // Animated falling bright yellow magma streaks
            const streakY = ((H - (time * 7.5 + lh.id) % H));
            const stPos = seg.localToWorld(lh.s, lh.u, streakY);
            engine.drawBox(stPos[0], stPos[1], stPos[2], lh.width * 0.45, 0.85, lh.len * 0.62, ry, [1.0, 0.8, 0.18], 1.35, false);
            // Sizzling base puddle
            const baseP = seg.localToWorld(lh.s, lh.u, 0.04);
            engine.drawBox(baseP[0], 0.04, baseP[2], lh.width + 0.55, 0.08, lh.len + 0.55, ry, [1.0, 0.35, 0.05], 1.15, false);
          } else if (lh.kind === 'lavaDrop') {
            // Ceiling telegraph magma sac (always visible so player knows lava will fall here!)
            const sacPos = seg.localToWorld(lh.s, lh.u, H - 0.36);
            const sacScale = lh.state === 'waiting' ? (1.0 + Math.sin(time * 9 + lh.id) * 0.1) : 1.15;
            engine.drawMesh(engine.meshes.lavaSac, sacPos[0], sacPos[1], sacPos[2], 0, ry, 0, sacScale, sacScale, sacScale, [1, 1, 1], 0.25, false);

            // Warning floor shimmer target directly beneath ceiling sac
            const floorTarget = seg.localToWorld(lh.s, lh.u, 0.025);
            if (lh.state === 'waiting') {
              const warnPulse = 0.4 + 0.45 * Math.sin(time * 11 + lh.id);
              engine.drawBox(floorTarget[0], 0.025, floorTarget[2], 1.55, 0.04, 1.55, ry, [1.0, 0.35, 0.06], warnPulse, false);
              // Dripping droplet visual
              const dropY = H - 0.6 - ((time * 4.2 + lh.id) % (H - 0.8));
              const dp = seg.localToWorld(lh.s, lh.u, dropY);
              engine.drawBox(dp[0], dp[1], dp[2], 0.16, 0.32, 0.16, ry, [1.0, 0.6, 0.12], 1.25, false);
            } else if (lh.state === 'falling' || lh.state === 'splashed') {
              const colH = H * Math.min(1, lh.fallProg);
              const colY = H - colH / 2;
              const colP = seg.localToWorld(lh.s, lh.u, colY);
              engine.drawBox(colP[0], colP[1], colP[2], 1.15, colH, 1.15, ry, [1.0, 0.32, 0.05], 1.2, false);
              if (lh.state === 'splashed' || lh.fallProg > 0.85) {
                const rad = lh.splashRadius * 2;
                engine.drawBox(floorTarget[0], 0.05, floorTarget[2], rad, 0.1, rad, ry, [1.0, 0.36, 0.06], 1.25, false);
                engine.drawBox(floorTarget[0], 0.08, floorTarget[2], rad * 0.55, 0.06, rad * 0.55, ry, [1.0, 0.78, 0.18], 1.35, false);
              }
            }
          } else if (lh.kind === 'lavaWallSpill') {
            // Molten lava pouring down the wall onto the floor and expanding inward!
            const wallU = lh.side * (hw - 0.12);
            const wallStream = seg.localToWorld(lh.s, wallU, H * 0.45);
            engine.drawBox(wallStream[0], wallStream[1], wallStream[2], 0.35, H * 0.9, 1.6, ry, [1.0, 0.28, 0.04], 1.15 * pulse, false);
            const spillCenterU = lh.side * (hw - lh.spreadWidth / 2);
            const floorPuddle = seg.localToWorld(lh.s, spillCenterU, 0.04);
            engine.drawBox(floorPuddle[0], 0.04, floorPuddle[2], lh.spreadWidth, 0.08, lh.len, ry, [1.0, 0.3, 0.05], 1.15, false);
            engine.drawBox(floorPuddle[0], 0.06, floorPuddle[2], lh.spreadWidth * 0.65, 0.05, lh.len * 0.65, ry, [1.0, 0.72, 0.16], 1.3, false);
          }
        }
      }

      // 5. Obstacle Monsters
      for (const m of seg.monsters) {
        if (!m.alive) continue;
        const pos = seg.localToWorld(m.s, m.u, 0);
        let mesh = engine.meshes.monsterScreamer;
        let bobY = Math.sin(time * 4.5 + m.phase) * 0.16;
        let rotY = ry;
        if (m.kind === 'crawler') {
          mesh = engine.meshes.monsterCrawler;
          bobY = Math.abs(Math.sin(time * 9 + m.phase)) * 0.08;
        } else if (m.kind === 'stalker') {
          mesh = engine.meshes.monsterStalker;
          bobY = 0;
          rotY += Math.sin(time * 7 + m.phase) * 0.22;
        } else if (m.kind === 'demon') {
          mesh = engine.meshes.monsterDemon;
          bobY = Math.sin(time * 5.2 + m.phase) * 0.12;
        } else if (m.kind === 'agent') {
          mesh = engine.meshes.monsterAgent;
          bobY = Math.abs(Math.sin(time * 7.5 + m.phase)) * 0.08;
        }
        const flashMul = m.hitFlash > 0 ? [1.6, 0.75, 0.75] : [1, 1, 1];
        const flashEm = m.hitFlash > 0 ? 0.5 : 0;
        engine.drawMesh(mesh, pos[0], pos[1] + bobY, pos[2], 0, rotY, 0, 1, 1, 1, flashMul, flashEm, false);
      }

      // 6. Items
      for (const it of seg.items) {
        if (!it.alive) continue;
        const bobY = 0.95 + Math.sin(time * 3.8 + it.bobPhase) * 0.18;
        const pos = seg.localToWorld(it.s, it.u, bobY);
        const mesh = engine.meshes['item_' + it.kind];
        if (mesh) {
          engine.drawMesh(mesh, pos[0], pos[1], pos[2], 0, time * 2.2 + it.bobPhase, 0, 1.18, 1.18, 1.18, [1, 1, 1], 0.22, false);
        }
      }
    }
  }

  window.TrackManager = TrackManager;
})();
