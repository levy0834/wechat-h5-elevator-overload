(() => {
  const STORAGE_KEY = "elevator-overload-king-v1";

  const screens = {
    start: document.getElementById("startScreen"),
    game: document.getElementById("gameScreen"),
    event: document.getElementById("eventScreen"),
    end: document.getElementById("endScreen")
  };

  const ui = {
    startBtn: document.getElementById("startBtn"),
    restartBtn: document.getElementById("restartBtn"),
    copyBtn: document.getElementById("copyBtn"),
    acceptBtn: document.getElementById("acceptBtn"),
    rejectBtn: document.getElementById("rejectBtn"),
    skillClear: document.getElementById("skillClear"),
    skillBluff: document.getElementById("skillBluff"),
    skillBuffer: document.getElementById("skillBuffer"),
    clearMeta: document.getElementById("clearMeta"),
    bluffMeta: document.getElementById("bluffMeta"),
    bufferMeta: document.getElementById("bufferMeta"),
    scoreText: document.getElementById("scoreText"),
    floorText: document.getElementById("floorText"),
    comboText: document.getElementById("comboText"),
    timeText: document.getElementById("timeText"),
    floorTimeText: document.getElementById("floorTimeText"),
    timeBar: document.getElementById("timeBar"),
    floorTimeBar: document.getElementById("floorTimeBar"),
    weightText: document.getElementById("weightText"),
    moodText: document.getElementById("moodText"),
    deliveredText: document.getElementById("deliveredText"),
    passengerEmoji: document.getElementById("passengerEmoji"),
    passengerName: document.getElementById("passengerName"),
    passengerDesc: document.getElementById("passengerDesc"),
    passengerWeight: document.getElementById("passengerWeight"),
    logBox: document.getElementById("logBox"),
    eventTitle: document.getElementById("eventTitle"),
    eventDesc: document.getElementById("eventDesc"),
    upgradeOptions: document.getElementById("upgradeOptions"),
    resultTitle: document.getElementById("resultTitle"),
    resultStats: document.getElementById("resultStats"),
    resultReason: document.getElementById("resultReason"),
    shareText: document.getElementById("shareText"),
    bestScoreStart: document.getElementById("bestScoreStart"),
    bestFloorStart: document.getElementById("bestFloorStart"),
    bestScoreEnd: document.getElementById("bestScoreEnd"),
    bestFloorEnd: document.getElementById("bestFloorEnd")
  };

  const defaultRecord = {
    bestScore: 0,
    bestFloor: 0,
    rounds: 0
  };

  const passengerTemplates = [
    {
      id: "worker",
      weight: 34,
      make() {
        const kg = randInt(56, 86);
        return {
          id: this.id,
          name: "普通打工人",
          emoji: "🧑‍💻",
          weight: kg,
          desc: `准备打卡，体重 ${kg}kg。`,
          onAccept: { mood: 2, score: 6 },
          onReject: { mood: -3, score: 0 },
          acceptLog: "打工人顺利上楼，工位保住了。",
          rejectLog: "打工人看了你一眼，默默走楼梯。"
        };
      }
    },
    {
      id: "boss",
      weight: 10,
      make() {
        return {
          id: this.id,
          name: "老板",
          emoji: "🧔‍♂️",
          weight: 96,
          desc: "背手站门口，眼神像季度考核。",
          onAccept: { mood: -4, score: 26 },
          onReject: { mood: -18, time: -3, score: -5 },
          acceptLog: "老板上车，全员屏住呼吸。",
          rejectLog: "你把老板劝下去了，群里开始疯狂 @ 你。"
        };
      }
    },
    {
      id: "rider",
      weight: 14,
      make() {
        return {
          id: this.id,
          name: "外卖员",
          emoji: "🛵",
          weight: 72,
          desc: "手里两杯奶茶，嘴里喊着马上超时。",
          onAccept: { mood: 5, score: 14, time: 3 },
          onReject: { mood: -7, score: 0 },
          acceptLog: "奶茶准时送达，楼里满意度上升。",
          rejectLog: "外卖员冲向楼梯，奶茶和情绪一起晃。"
        };
      }
    },
    {
      id: "couple",
      weight: 12,
      make() {
        const kg = randInt(118, 136);
        return {
          id: this.id,
          name: "情侣档",
          emoji: "💑",
          weight: kg,
          desc: `两人同乘，体重合计 ${kg}kg。`,
          onAccept: { mood: 9, score: 18 },
          onReject: { mood: -10, score: -3 },
          acceptLog: "情侣发糖成功，电梯气氛回暖。",
          rejectLog: "情侣当场互相安慰，围观群众给你记了一笔。"
        };
      }
    },
    {
      id: "mover",
      weight: 10,
      make() {
        const kg = randInt(150, 182);
        return {
          id: this.id,
          name: "搬货大叔",
          emoji: "📦",
          weight: kg,
          desc: `抱着打印纸和饮水桶，体重 ${kg}kg。`,
          onAccept: { mood: -3, score: 24 },
          onReject: { mood: -4, score: 2 },
          acceptLog: "大叔和货都进来了，钢缆在努力。",
          rejectLog: "大叔点头理解，推车转向货梯。"
        };
      }
    },
    {
      id: "dog",
      weight: 8,
      make() {
        return {
          id: this.id,
          name: "遛狗同事",
          emoji: "🐕",
          weight: 84,
          desc: "狗子很兴奋，尾巴已进入横扫模式。",
          onAccept: { mood: 4, score: 10, floorTime: -1.3 },
          onReject: { mood: -5, score: 1 },
          acceptLog: "狗子转了三圈，大家都笑了但时间变紧。",
          rejectLog: "狗子汪了一声，你假装没听见。"
        };
      }
    },
    {
      id: "intern",
      weight: 12,
      make() {
        return {
          id: this.id,
          name: "实习生",
          emoji: "🧑‍🎓",
          weight: randInt(48, 62),
          desc: "抱着电脑和梦想，眼神清澈。",
          onAccept: { mood: 6, score: 12, combo: 1 },
          onReject: { mood: -2, score: 0 },
          acceptLog: "实习生收到善意，团队氛围 +1。",
          rejectLog: "实习生说没事，我跑楼梯也算锻炼。"
        };
      }
    }
  ];

  const upgradeTemplates = [
    {
      id: "cable",
      title: "钢缆升级",
      desc: "+90kg 最大承重",
      apply(g) {
        g.maxWeight += 90;
      }
    },
    {
      id: "hype",
      title: "精神鼓舞",
      desc: "+22 情绪",
      apply(g) {
        g.mood = clamp(g.mood + 22, 0, 100);
      }
    },
    {
      id: "overtime",
      title: "延时加班",
      desc: "+12s 总倒计时",
      apply(g) {
        g.totalTime += 12;
        g.maxTotalTime += 12;
      }
    },
    {
      id: "training",
      title: "调度培训",
      desc: "技能冷却 -12%",
      apply(g) {
        g.skills.clear.cd = Math.max(10, g.skills.clear.cd * 0.88);
        g.skills.bluff.cd = Math.max(7, g.skills.bluff.cd * 0.88);
        g.skills.buffer.cd = Math.max(9, g.skills.buffer.cd * 0.88);
      }
    },
    {
      id: "shield",
      title: "缓冲电容",
      desc: "+1 超载缓冲层",
      apply(g) {
        g.shields = Math.min(3, g.shields + 1);
      }
    }
  ];

  let record = loadRecord();
  let game = null;

  renderRecord();
  bindEvents();
  requestAnimationFrame(loop);

  function bindEvents() {
    ui.startBtn.addEventListener("click", startGame);
    ui.restartBtn.addEventListener("click", startGame);
    ui.acceptBtn.addEventListener("click", () => decide(true));
    ui.rejectBtn.addEventListener("click", () => decide(false));
    ui.skillClear.addEventListener("click", useClear);
    ui.skillBluff.addEventListener("click", useBluff);
    ui.skillBuffer.addEventListener("click", useBuffer);
    ui.copyBtn.addEventListener("click", copyShare);
  }

  function startGame() {
    game = {
      running: true,
      paused: false,
      score: 0,
      floor: 1,
      combo: 0,
      maxCombo: 0,
      delivered: 0,
      mood: 70,
      maxWeight: 700,
      weight: 0,
      cabin: [],
      currentPassenger: null,
      totalTime: 75,
      maxTotalTime: 75,
      floorTime: 9,
      floorDuration: 9,
      elapsed: 0,
      reason: "",
      bluffActive: false,
      shields: 0,
      skills: {
        clear: { cd: 20, lastUsed: -999 },
        bluff: { cd: 14, lastUsed: -999 },
        buffer: { cd: 18, lastUsed: -999 }
      }
    };

    nextPassenger();
    setScreen("game");
    setScreen("event", false);
    log("上班打卡完成。电梯开始接客，别让它超重。", false);
    updateUI();
  }

  let lastTime = performance.now();

  function loop(now) {
    const dt = Math.min(0.08, (now - lastTime) / 1000);
    lastTime = now;

    if (game && game.running && !game.paused) {
      game.elapsed += dt;
      game.totalTime = Math.max(0, game.totalTime - dt);
      game.floorTime = Math.max(0, game.floorTime - dt);

      if (game.totalTime <= 0) {
        endGame("打卡机提醒：下班时间到了。");
      } else if (game.mood <= 0) {
        endGame("乘客情绪崩盘，电梯口开始集体吐槽。");
      } else if (game.floorTime <= 0) {
        dispatchFloor();
      }

      updateUI();
    }

    requestAnimationFrame(loop);
  }

  function decide(accept) {
    if (!game || !game.running || game.paused || !game.currentPassenger) {
      return;
    }

    const p = game.currentPassenger;
    if (accept) {
      const projected = game.weight + p.weight;
      if (projected > game.maxWeight) {
        if (game.shields > 0 && projected <= game.maxWeight + 140) {
          game.shields -= 1;
          game.weight = projected;
          game.cabin.push(p);
          applyEffect(p.onAccept);
          game.mood = clamp(game.mood - 6, 0, 100);
          log(`触发超载缓冲：${p.name} 挤进电梯，护盾抵消了事故。`);
          nextPassenger();
          updateUI();
          return;
        }
        endGame(`电梯超载爆灯：${projected}kg / ${game.maxWeight}kg。`);
        return;
      }

      game.weight = projected;
      game.cabin.push(p);
      applyEffect(p.onAccept);
      log(p.acceptLog);
    } else {
      if (game.bluffActive) {
        game.bluffActive = false;
        const base = Object.assign({}, p.onReject);
        base.mood = Math.max(0, base.mood || 0);
        base.score = (base.score || 0) + 8;
        applyEffect(base);
        log(`忽悠成功：${p.name} 被你劝去隔壁电梯。`);
      } else {
        applyEffect(p.onReject);
        log(p.rejectLog);
      }
    }

    game.mood = clamp(game.mood, 0, 100);
    game.score = Math.max(0, game.score);
    nextPassenger();
    updateUI();
  }

  function applyEffect(effect) {
    if (!effect) {
      return;
    }
    game.mood += effect.mood || 0;
    game.score += effect.score || 0;
    game.totalTime += effect.time || 0;
    game.floorTime += effect.floorTime || 0;
    if (effect.combo) {
      game.combo += effect.combo;
      game.maxCombo = Math.max(game.maxCombo, game.combo);
    }
    game.totalTime = clamp(game.totalTime, 0, game.maxTotalTime + 25);
    game.floorTime = clamp(game.floorTime, 0, game.floorDuration + 4);
  }

  function dispatchFloor() {
    if (!game || !game.running) {
      return;
    }

    if (game.cabin.length === 0) {
      game.combo = 0;
      game.mood = clamp(game.mood - 8, 0, 100);
      game.score = Math.max(0, game.score - 4);
      log("空梯发车，本层 KPI 掉了一点。");
      game.floor += 1;
      game.floorDuration = Math.max(5, 9 - (game.floor - 1) * 0.08);
      game.floorTime = game.floorDuration;
      if (game.floor % 3 === 0) {
        openUpgradeEvent();
      }
    } else {
      const riders = game.cabin.length;
      let gain = riders * 12 + Math.round(game.weight / 20) + game.floor * 3;

      if (game.weight >= game.maxWeight * 0.82 && game.weight <= game.maxWeight * 1.02 && game.mood >= 58) {
        game.combo += 1;
        const perfectBonus = 30 + game.combo * 12;
        gain += perfectBonus;
        game.mood = clamp(game.mood + 5, 0, 100);
        log(`完美放行 x${game.combo}：满载但安全，奖励 +${perfectBonus}。`);
      } else if (game.weight >= game.maxWeight * 0.58 && game.mood >= 45) {
        game.combo += 1;
        const chain = game.combo * 7;
        gain += chain;
        log(`稳定放行：连击延续，额外 +${chain}。`);
      } else {
        if (game.combo > 0) {
          log("放行质量一般，连击断了。", false);
        }
        game.combo = 0;
      }

      game.maxCombo = Math.max(game.maxCombo, game.combo);
      game.score += Math.max(6, gain);
      game.delivered += riders;
      game.floor += 1;
      game.cabin = [];
      game.weight = 0;
      game.floorDuration = Math.max(5, 9 - (game.floor - 1) * 0.08);
      game.floorTime = game.floorDuration;

      if (game.floor % 3 === 0) {
        openUpgradeEvent();
      }
    }

    nextPassenger();
    updateUI();
  }

  function openUpgradeEvent() {
    game.paused = true;
    const options = pickUnique(upgradeTemplates, 3);
    ui.eventTitle.textContent = `第 ${game.floor} 层物业升级三选一`;
    ui.eventDesc.textContent = "写字楼临时改规则，选一条继续冲分。";
    ui.upgradeOptions.innerHTML = "";

    options.forEach((opt) => {
      const btn = document.createElement("button");
      btn.className = "btn upgrade-item";
      btn.textContent = `${opt.title}：${opt.desc}`;
      btn.addEventListener("click", () => {
        opt.apply(game);
        game.floorTime = Math.max(game.floorTime, game.floorDuration * 0.75);
        game.paused = false;
        setScreen("event", false);
        log(`已选择升级：${opt.title}。`);
        updateUI();
      });
      ui.upgradeOptions.appendChild(btn);
    });

    setScreen("event", true);
  }

  function useClear() {
    if (!game || !game.running || game.paused) {
      return;
    }
    if (!isSkillReady("clear")) {
      return;
    }
    game.skills.clear.lastUsed = game.elapsed;

    const removed = game.cabin.length;
    game.cabin = [];
    game.weight = 0;
    game.combo = 0;
    game.mood = clamp(game.mood - 6, 0, 100);
    game.floorTime = Math.min(game.floorDuration + 2.2, game.floorTime + 2.2);
    log(`强制清客启动：清空 ${removed} 人，保住了电梯。`);
    updateUI();
  }

  function useBluff() {
    if (!game || !game.running || game.paused) {
      return;
    }
    if (!isSkillReady("bluff") || game.bluffActive) {
      return;
    }
    game.skills.bluff.lastUsed = game.elapsed;
    game.bluffActive = true;
    log("忽悠一下已就位：下一次拒绝不掉情绪，还加一点分。", false);
    updateUI();
  }

  function useBuffer() {
    if (!game || !game.running || game.paused) {
      return;
    }
    if (!isSkillReady("buffer") || game.shields >= 3) {
      return;
    }
    game.skills.buffer.lastUsed = game.elapsed;
    game.shields += 1;
    log(`超载缓冲 +1，当前护盾 ${game.shields} 层。`);
    updateUI();
  }

  function isSkillReady(key) {
    const skill = game.skills[key];
    return game.elapsed - skill.lastUsed >= skill.cd;
  }

  function nextPassenger() {
    if (!game || !game.running) {
      return;
    }

    game.currentPassenger = generatePassenger();
    const p = game.currentPassenger;
    ui.passengerEmoji.textContent = p.emoji;
    ui.passengerName.textContent = p.name;
    ui.passengerDesc.textContent = p.desc;
    ui.passengerWeight.textContent = `预计增加：${p.weight}kg`;
  }

  function generatePassenger() {
    const heavyBoost = Math.min(16, game.floor * 0.9);
    const pool = passengerTemplates.map((tpl) => {
      let weight = tpl.weight;
      if (tpl.id === "mover" || tpl.id === "boss" || tpl.id === "couple") {
        weight += heavyBoost;
      }
      return { tpl, weight };
    });

    const selectedTpl = weightedPick(pool);
    const passenger = selectedTpl.make();

    if (Math.random() < Math.min(0.28, game.floor * 0.012)) {
      passenger.weight += randInt(4, 16);
      passenger.desc += " 今天还背了额外行李。";
    }
    return passenger;
  }

  function endGame(reason) {
    if (!game || !game.running) {
      return;
    }

    game.running = false;
    game.reason = reason;
    setScreen("event", false);

    record.rounds += 1;
    if (game.score > record.bestScore) {
      record.bestScore = Math.floor(game.score);
      record.bestFloor = Math.max(record.bestFloor, game.floor);
    } else {
      record.bestFloor = Math.max(record.bestFloor, game.floor);
    }
    saveRecord(record);

    ui.resultTitle.textContent = titleByScore(game.score);
    ui.resultStats.textContent = `得分 ${Math.floor(game.score)}，送达 ${game.delivered} 人，抵达 ${game.floor} 层，最高连击 x${game.maxCombo}。`;
    ui.resultReason.textContent = `结束原因：${reason}`;

    const share = buildShareText();
    ui.shareText.value = share;

    renderRecord();
    setScreen("end");
  }

  function buildShareText() {
    const score = Math.floor(game.score);
    const level = score >= 1200 ? "电梯 CEO" : score >= 800 ? "楼宇扛把子" : score >= 500 ? "资深调度员" : "实习调度员";

    return [
      `我在《电梯超重王》拿了 ${score} 分，冲到 ${game.floor} 层，送达 ${game.delivered} 人！`,
      `最高连击 x${game.maxCombo}，称号：${level}。`,
      "老板、外卖、情侣都被我安排明白了，谁说按电梯没有技术含量？"
    ].join("\n");
  }

  function copyShare() {
    const text = ui.shareText.value;
    if (!text) {
      return;
    }

    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(() => {
        log("战绩文案已复制，快去群里发。", false);
      }).catch(() => fallbackCopy(text));
      return;
    }
    fallbackCopy(text);
  }

  function fallbackCopy(text) {
    ui.shareText.focus();
    ui.shareText.select();
    try {
      document.execCommand("copy");
      log("战绩文案已复制，快去群里发。", false);
    } catch (e) {
      log("复制失败，请手动长按复制。", false);
    }
  }

  function updateUI() {
    if (!game) {
      return;
    }

    ui.scoreText.textContent = Math.floor(game.score);
    ui.floorText.textContent = game.floor;
    ui.comboText.textContent = `x${game.combo}`;
    ui.timeText.textContent = `${game.totalTime.toFixed(1)}s`;
    ui.floorTimeText.textContent = `${game.floorTime.toFixed(1)}s`;
    ui.weightText.textContent = `${Math.round(game.weight)} / ${Math.round(game.maxWeight)} kg`;
    ui.moodText.textContent = Math.round(game.mood);
    ui.deliveredText.textContent = game.delivered;

    ui.timeBar.style.width = `${(game.totalTime / game.maxTotalTime) * 100}%`;
    ui.floorTimeBar.style.width = `${(game.floorTime / game.floorDuration) * 100}%`;

    updateSkillUI();
  }

  function updateSkillUI() {
    const clearLeft = skillLeft("clear");
    const bluffLeft = skillLeft("bluff");
    const bufferLeft = skillLeft("buffer");

    ui.clearMeta.textContent = clearLeft <= 0 ? "就绪" : `CD ${clearLeft.toFixed(1)}s`;
    ui.bluffMeta.textContent = game.bluffActive ? "进行中" : (bluffLeft <= 0 ? "就绪" : `CD ${bluffLeft.toFixed(1)}s`);
    ui.bufferMeta.textContent = `${game.shields}盾 ${bufferLeft <= 0 ? "就绪" : `CD ${bufferLeft.toFixed(1)}s`}`;

    ui.skillClear.disabled = clearLeft > 0 || !game.running || game.paused;
    ui.skillBluff.disabled = bluffLeft > 0 || game.bluffActive || !game.running || game.paused;
    ui.skillBuffer.disabled = bufferLeft > 0 || game.shields >= 3 || !game.running || game.paused;
    ui.acceptBtn.disabled = !game.running || game.paused;
    ui.rejectBtn.disabled = !game.running || game.paused;
  }

  function skillLeft(key) {
    const skill = game.skills[key];
    return Math.max(0, skill.cd - (game.elapsed - skill.lastUsed));
  }

  function setScreen(name, force) {
    if (name === "event") {
      screens.event.classList.toggle("active", Boolean(force));
      return;
    }

    Object.values(screens).forEach((el) => {
      if (el === screens.event) {
        el.classList.remove("active");
        return;
      }
      el.classList.remove("active");
    });
    screens[name].classList.add("active");
  }

  function renderRecord() {
    ui.bestScoreStart.textContent = record.bestScore;
    ui.bestFloorStart.textContent = `最高楼层：${record.bestFloor} 层`;
    ui.bestScoreEnd.textContent = record.bestScore;
    ui.bestFloorEnd.textContent = `最高楼层：${record.bestFloor} 层`;
  }

  function log(text, animate = true) {
    ui.logBox.textContent = text;
    if (!animate) {
      return;
    }
    ui.logBox.style.transform = "scale(1.01)";
    setTimeout(() => {
      ui.logBox.style.transform = "scale(1)";
    }, 120);
  }

  function weightedPick(pool) {
    const total = pool.reduce((sum, item) => sum + item.weight, 0);
    let r = Math.random() * total;
    for (const item of pool) {
      r -= item.weight;
      if (r <= 0) {
        return item.tpl;
      }
    }
    return pool[pool.length - 1].tpl;
  }

  function pickUnique(arr, count) {
    const copy = arr.slice();
    const result = [];
    while (result.length < count && copy.length) {
      const idx = Math.floor(Math.random() * copy.length);
      result.push(copy.splice(idx, 1)[0]);
    }
    return result;
  }

  function titleByScore(score) {
    if (score >= 1200) {
      return "你是写字楼电梯传说";
    }
    if (score >= 800) {
      return "你已经是楼层调度总监";
    }
    if (score >= 500) {
      return "你是合格的电梯秩序守护者";
    }
    return "这把先热身，下把冲榜";
  }

  function loadRecord() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        return Object.assign({}, defaultRecord);
      }
      const parsed = JSON.parse(raw);
      return {
        bestScore: Number(parsed.bestScore) || 0,
        bestFloor: Number(parsed.bestFloor) || 0,
        rounds: Number(parsed.rounds) || 0
      };
    } catch (e) {
      return Object.assign({}, defaultRecord);
    }
  }

  function saveRecord(next) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  }

  function clamp(value, min, max) {
    return Math.min(max, Math.max(min, value));
  }

  function randInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }
})();
