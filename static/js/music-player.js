class BirthdayMusicPlayer {
  constructor() {
    // 初始化元素
    this.audio = document.getElementById('birthdayMusic');
    this.musicSelect = document.getElementById('musicSelect');
    this.volumeSlider = document.getElementById('volumeSlider');
    this.volumeValue = document.getElementById('volumeValue');
    this.playBtn = document.getElementById('playBtn');
    this.pauseBtn = document.getElementById('pauseBtn');
    this.replayBtn = document.getElementById('replayBtn');

    // 歌曲列表（与下拉框选项对应）
    this.songList = [
      'music/birthday1.mp3',
      'music/birthday2.mp3',
      'music/birthday3.mp3'
    ];

    // 初始化状态
    this.currentSongIndex = 0;
    this.isPlaying = false;

    // 页面加载时恢复状态
    this.restoreMusicState();
    this.init();
  }

  // 初始化事件绑定
  init() {
    // 设置默认音量（如果存储无状态）
    if (!this.audio.volume) {
      this.audio.volume = this.volumeSlider.value || 0.8;
      this.volumeValue.textContent = Math.round(this.audio.volume * 100) + '%';
    }

    // 绑定所有事件
    this.bindEvents();

    // 监听跨页面状态更新
    window.addEventListener('storage', (e) => {
      if (e.key === 'musicStateUpdated') {
        this.restoreMusicState();
      }
    });
  }

  // 从SessionStorage恢复音乐状态
  restoreMusicState() {
    const savedState = JSON.parse(sessionStorage.getItem('musicState') || '{}');
    // 恢复当前歌曲
    if (savedState.musicSrc) {
      const fullSrc = `static/${savedState.musicSrc}`;
      this.audio.src = fullSrc;
      // 同步下拉框和当前歌曲索引
      Array.from(this.musicSelect.options).forEach((option, index) => {
        if (option.value === savedState.musicSrc) {
          this.musicSelect.selectedIndex = index;
          this.currentSongIndex = index;
        }
      });
    } else {
      // 无保存状态时加载默认歌曲
      this.audio.src = `static/${this.songList[0]}`;
      this.saveMusicState();
    }
    // 恢复音量
    if (savedState.volume) {
      this.audio.volume = savedState.volume;
      this.volumeSlider.value = savedState.volume;
      this.volumeValue.textContent = Math.round(savedState.volume * 100) + '%';
    }
    // 恢复播放进度
    if (savedState.currentTime) {
      this.audio.currentTime = savedState.currentTime;
    }
    // 恢复播放状态
    this.isPlaying = savedState.isPlaying || false;
    if (this.isPlaying) {
      this.audio.play().catch(err => console.log('需手动点击播放：', err));
    }
  }

  // 保存音乐状态到SessionStorage
  saveMusicState() {
    const musicState = {
      musicSrc: this.musicSelect.value,
      volume: this.audio.volume,
      currentTime: this.audio.currentTime,
      isPlaying: !this.audio.paused,
      currentSongIndex: this.currentSongIndex // 保存当前歌曲索引（用于循环）
    };
    sessionStorage.setItem('musicState', JSON.stringify(musicState));
    // 触发localStorage事件，通知其他页面更新
    localStorage.setItem('musicStateUpdated', Date.now());
  }

  // 加载指定歌曲
  loadSong(songSrc) {
    const fullSrc = `static/${songSrc}`;
    this.audio.src = fullSrc;
    // 同步下拉框和索引
    Array.from(this.musicSelect.options).forEach((option, index) => {
      if (option.value === songSrc) {
        this.musicSelect.selectedIndex = index;
        this.currentSongIndex = index;
      }
    });
    // 保存状态并播放
    this.saveMusicState();
    this.play();
  }

  // 播放当前歌曲
  play() {
    this.audio.play().then(() => {
      this.isPlaying = true;
      this.saveMusicState(); // 播放状态变化时保存
    }).catch(err => console.log('播放需手动触发：', err));
  }

  // 暂停当前歌曲
  pause() {
    this.audio.pause();
    this.isPlaying = false;
    this.saveMusicState(); // 暂停状态变化时保存
  }

  // 重播当前歌曲
  replay() {
    this.audio.currentTime = 0;
    this.play();
  }

  // 切换到下一首（顺序循环）
  playNextSong() {
    // 更新索引（循环）
    this.currentSongIndex = (this.currentSongIndex + 1) % this.songList.length;
    // 加载下一首并保存状态
    this.loadSong(this.songList[this.currentSongIndex]);
  }

  // 绑定所有事件
  bindEvents() {
    // 下拉框选曲
    this.musicSelect.addEventListener('change', () => {
      this.currentSongIndex = this.musicSelect.selectedIndex;
      this.loadSong(this.songList[this.currentSongIndex]);
    });

    // 音量调节
    this.volumeSlider.addEventListener('input', () => {
      this.audio.volume = this.volumeSlider.value;
      this.volumeValue.textContent = Math.round(this.audio.volume * 100) + '%';
      this.saveMusicState();
    });

    // 播放按钮
    this.playBtn.addEventListener('click', () => this.play());

    // 暂停按钮
    this.pauseBtn.addEventListener('click', () => this.pause());

    // 重播按钮
    this.replayBtn.addEventListener('click', () => this.replay());

    // 歌曲播放结束自动切下一首（顺序循环）
    this.audio.addEventListener('ended', () => {
      this.playNextSong();
    });

    // 播放进度变化时保存（每1秒一次，避免频繁存储）
    this.audio.addEventListener('timeupdate', () => {
      if (Math.floor(this.audio.currentTime) % 1 === 0) {
        this.saveMusicState();
      }
    });

    // 页面首次点击触发播放（解决浏览器自动播放限制）
    document.body.addEventListener('click', () => {
      if (!this.isPlaying) {
        this.play();
      }
    }, { once: true });
  }
}

// 页面加载完成后初始化播放器
window.addEventListener('DOMContentLoaded', () => {
  new BirthdayMusicPlayer();
});