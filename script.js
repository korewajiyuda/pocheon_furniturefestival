(() => {
  const stageWrapper = document.getElementById('stageWrapper');
  const posterCursor = document.getElementById('posterCursor');
  const folderButtons = Array.from(document.querySelectorAll('.folder-trigger'));
  const panels = Array.from(document.querySelectorAll('.folder-panel'));
  const emptyGuide = document.getElementById('emptyGuide');
  const viewButtons = Array.from(document.querySelectorAll('.ctrl-btn'));

  // 체험 탭 요소
  const catTabs = Array.from(document.querySelectorAll('.cat-tab'));
  const catPanels = Array.from(document.querySelectorAll('[data-cat-panel]'));

  // 네이버 예약 UI 요소
  const dateButtons = Array.from(document.querySelectorAll('.date-btn'));
  const nbItems = Array.from(document.querySelectorAll('.nb-item'));
  const nbTimeGrid = document.getElementById('nbTimeGrid');
  const nbSelectionText = document.getElementById('nbSelectionText');
  const nbSubmitBtn = document.getElementById('nbSubmitBtn');

  // 원본 일러스트 3종 아트보드와 1:1 일치하는 커서 도착 좌표
  const CURSOR_TARGETS = {
    idle:    { left: '22.80%', top: '81.80%' },
    place:   { left: '16.05%', top: '72.18%' },
    program: { left: '16.05%', top: '81.66%' },
    booking: { left: '16.28%', top: '90.90%' },
  };

  // 품목 유형별 운영 회차 시각
  const SLOTS_BY_TYPE = {
    '50': ['10:00', '11:00', '13:00', '14:00', '15:00', '16:00', '17:00'],
    '25': [
      '10:00', '10:30', '11:00', '11:30',
      '13:00', '13:30', '14:00', '14:30', '15:00',
      '15:30', '16:00', '16:30', '17:00', '17:30',
    ],
  };

  let currentFolder = null;
  let revealTimer = null;
  let clickAnimTimer = null;

  const bookingState = {
    date: '10.16(토)',
    itemName: '원목 스툴',
    type: '50',
    time: '10:00',
    notified: false,
  };

  function triggerCursorClick() {
    posterCursor.classList.remove('is-clicking');
    void posterCursor.offsetWidth;
    posterCursor.classList.add('is-clicking');

    clearTimeout(clickAnimTimer);
    clickAnimTimer = setTimeout(() => {
      posterCursor.classList.remove('is-clicking');
    }, 450);
  }

  function showPanel(folderKey) {
    if (emptyGuide) {
      emptyGuide.hidden = true;
    }

    panels.forEach((panel) => {
      const isMatch = panel.dataset.panel === folderKey;
      panel.hidden = !isMatch;
      if (isMatch) {
        panel.style.animation = 'none';
        void panel.offsetWidth;
        panel.style.animation = '';
      }
    });

    folderButtons.forEach((btn) => {
      const active = btn.dataset.folder === folderKey;
      btn.classList.toggle('is-selected', active);
      btn.setAttribute('aria-expanded', active ? 'true' : 'false');
    });
  }

  function selectFolder(folderKey) {
    const target = CURSOR_TARGETS[folderKey];
    if (!target) return;

    clearTimeout(revealTimer);

    const isSameFolder = currentFolder === folderKey;
    currentFolder = folderKey;

    posterCursor.style.left = target.left;
    posterCursor.style.top = target.top;

    const delay = isSameFolder ? 20 : 340;
    revealTimer = setTimeout(() => {
      triggerCursorClick();
      showPanel(folderKey);
    }, delay);
  }

  function resetPoster() {
    clearTimeout(revealTimer);
    currentFolder = null;
    posterCursor.style.left = CURSOR_TARGETS.idle.left;
    posterCursor.style.top = CURSOR_TARGETS.idle.top;
    panels.forEach((panel) => {
      panel.hidden = true;
    });
    if (emptyGuide) {
      emptyGuide.hidden = false;
    }
    folderButtons.forEach((btn) => {
      btn.classList.remove('is-selected');
      btn.setAttribute('aria-expanded', 'false');
    });
  }

  // 네이버 예약 회차 버튼 렌더링 & 요약 업데이트
  function updateBookingFooter() {
    nbSelectionText.innerHTML = `<strong>${bookingState.date} ${bookingState.time}</strong> · ${bookingState.itemName}`;
    if (bookingState.notified) {
      nbSubmitBtn.classList.add('is-done');
      nbSubmitBtn.innerHTML = `<span class="n-icon">✓</span> 9.25 오픈 알림 설정됨`;
    } else {
      nbSubmitBtn.classList.remove('is-done');
      nbSubmitBtn.innerHTML = `<span class="n-icon">N</span> 네이버 예약 오픈 알림받기`;
    }
  }

  function renderTimeSlots() {
    const slots = SLOTS_BY_TYPE[bookingState.type] || SLOTS_BY_TYPE['50'];
    if (!slots.includes(bookingState.time)) {
      bookingState.time = slots[0];
    }

    nbTimeGrid.classList.toggle('is-dense', bookingState.type === '25');
    nbTimeGrid.innerHTML = '';

    slots.forEach((timeStr) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'nb-slot-btn' + (timeStr === bookingState.time ? ' is-active' : '');
      btn.textContent = timeStr;
      btn.addEventListener('click', () => {
        bookingState.time = timeStr;
        bookingState.notified = false;
        Array.from(nbTimeGrid.children).forEach((el) => {
          el.classList.toggle('is-active', el === btn);
        });
        updateBookingFooter();
      });
      nbTimeGrid.appendChild(btn);
    });

    updateBookingFooter();
  }

  // 폴더 클릭 이벤트
  folderButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      selectFolder(btn.dataset.folder);
    });
  });

  // 체험 패널 카테고리 탭 전환
  catTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const cat = tab.dataset.cat;
      catTabs.forEach((t) => {
        const active = t === tab;
        t.classList.toggle('is-active', active);
        t.setAttribute('aria-selected', active ? 'true' : 'false');
      });
      catPanels.forEach((view) => {
        view.hidden = view.dataset.catPanel !== cat;
      });
    });
  });

  // 네이버 예약 날짜 선택
  dateButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      bookingState.date = btn.dataset.date;
      bookingState.notified = false;
      dateButtons.forEach((b) => b.classList.toggle('is-active', b === btn));
      updateBookingFooter();
    });
  });

  // 네이버 예약 품목 선택
  nbItems.forEach((itemBtn) => {
    itemBtn.addEventListener('click', () => {
      bookingState.itemName = itemBtn.dataset.name;
      bookingState.type = itemBtn.dataset.type;
      bookingState.notified = false;
      nbItems.forEach((el) => el.classList.toggle('is-selected', el === itemBtn));
      renderTimeSlots();
    });
  });

  // 네이버 예약 오픈 알림 버튼
  nbSubmitBtn.addEventListener('click', () => {
    bookingState.notified = !bookingState.notified;
    updateBookingFooter();
  });

  // 뷰 모드 전환 (크게 보기 / 한 화면 맞춤)
  viewButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const mode = btn.dataset.view;
      stageWrapper.dataset.view = mode;
      viewButtons.forEach((b) => b.classList.toggle('is-active', b === btn));
    });
  });

  // ESC 초기화
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      resetPoster();
    }
  });

  // 초기 회차 그리드 세팅
  renderTimeSlots();
})();
