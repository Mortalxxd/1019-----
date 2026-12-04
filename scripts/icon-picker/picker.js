/* 图标选择器交互：数据由 scripts/build-icon-picker.mjs 在构建时内联（ICON_DATA / ICON_CATEGORIES） */
(function () {
  'use strict'

  var STORE_KEY = 'jtb.iconPicker.v1'
  var SIZES = [16, 20, 24, 32, 40]

  var state = {
    q: '',
    cat: 'all',
    variant: 'outline',
    size: 24,
    pickedOnly: false,
    theme: 'light',
    picked: [],
  }

  /* ---------------- 存储 ---------------- */
  function load() {
    try {
      var raw = localStorage.getItem(STORE_KEY)
      if (!raw) return
      var saved = JSON.parse(raw)
      if (Array.isArray(saved.picked)) {
        state.picked = saved.picked.filter(function (name) {
          return ICON_MAP[name]
        })
      }
      if (saved.theme === 'dark' || saved.theme === 'light') state.theme = saved.theme
      if (SIZES.indexOf(saved.size) >= 0) state.size = saved.size
      if (saved.variant === 'filled' || saved.variant === 'outline') state.variant = saved.variant
    } catch (error) {
      /* 隐私模式下 localStorage 不可用：忽略，按默认值工作 */
    }
  }

  function save() {
    try {
      localStorage.setItem(
        STORE_KEY,
        JSON.stringify({ picked: state.picked, theme: state.theme, size: state.size, variant: state.variant }),
      )
    } catch (error) {
      /* 同上 */
    }
  }

  /* ---------------- SVG ---------------- */
  function svgOf(icon, variant, size) {
    var filled = variant === 'filled' && icon.f
    if (filled) {
      return (
        '<svg viewBox="0 0 24 24" width="' +
        size +
        '" height="' +
        size +
        '" fill="currentColor" aria-hidden="true" focusable="false">' +
        icon.f +
        '</svg>'
      )
    }
    return (
      '<svg viewBox="0 0 24 24" width="' +
      size +
      '" height="' +
      size +
      '" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' +
      icon.o +
      '</svg>'
    )
  }

  function standaloneSvg(icon, variant, size) {
    return svgOf(icon, variant, size).replace(
      '<svg ',
      '<svg xmlns="http://www.w3.org/2000/svg" ',
    )
  }

  /* ---------------- 过滤 ---------------- */
  function matches(icon) {
    if (state.variant === 'filled' && !icon.f) return false
    if (state.cat !== 'all' && icon.c !== state.cat) return false
    if (state.pickedOnly && state.picked.indexOf(icon.n) < 0) return false
    var q = state.q.trim().toLowerCase()
    if (!q) return true
    if (icon.n.indexOf(q) >= 0 || icon.z.indexOf(q) >= 0) return true
    for (var i = 0; i < icon.k.length; i++) {
      if (icon.k[i].toLowerCase().indexOf(q) >= 0) return true
    }
    for (var j = 0; j < icon.a.length; j++) {
      if (icon.a[j].indexOf(q) >= 0) return true
    }
    return false
  }

  function visibleIcons() {
    return ICON_DATA.filter(matches)
  }

  /* ---------------- 渲染 ---------------- */
  var elGrid = document.getElementById('grid')
  var elChips = document.getElementById('chips')
  var elCount = document.getElementById('count')
  var elPicked = document.getElementById('picked')
  var elPickedCount = document.getElementById('picked-count')
  var elEmpty = document.getElementById('empty')
  var elSearch = document.getElementById('search')
  var elToast = document.getElementById('toast')

  var COPY_ICON =
    '<svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8v-2a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/></svg>'
  var CLOSE_ICON =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"/></svg>'

  function renderChips() {
    var counts = {}
    ICON_DATA.forEach(function (icon) {
      if (state.variant === 'filled' && !icon.f) return
      counts[icon.c] = (counts[icon.c] || 0) + 1
    })
    var total = Object.keys(counts).reduce(function (sum, key) {
      return sum + counts[key]
    }, 0)

    var html = chipHtml('all', '全部图标', total)
    ICON_CATEGORIES.forEach(function (cat) {
      html += chipHtml(cat.id, cat.label, counts[cat.id] || 0)
    })
    elChips.innerHTML = html
  }

  function chipHtml(id, label, count) {
    return (
      '<button type="button" class="pk-chip" data-cat="' +
      id +
      '" aria-pressed="' +
      (state.cat === id) +
      '" title="' +
      (id === 'all' ? '显示全部图标' : label) +
      '">' +
      label +
      '<em>' +
      count +
      '</em></button>'
    )
  }

  function renderGrid() {
    var list = visibleIcons()
    var html = ''
    for (var i = 0; i < list.length; i++) {
      var icon = list[i]
      var on = state.picked.indexOf(icon.n) >= 0
      html +=
        '<button type="button" class="pk-card' +
        (on ? ' is-selected' : '') +
        '" data-name="' +
        icon.n +
        '" aria-pressed="' +
        on +
        '" title="' +
        icon.z +
        ' · ' +
        icon.n +
        '">' +
        '<span class="pk-card-icon">' +
        svgOf(icon, state.variant, state.size) +
        '</span>' +
        '<span class="pk-card-zh">' +
        icon.z +
        '</span>' +
        '<span class="pk-card-name">' +
        icon.n +
        '</span>' +
        '<span class="pk-card-copy" role="button" aria-label="复制 ' +
        icon.n +
        '">' +
        COPY_ICON +
        '复制</span>' +
        '</button>'
    }
    elGrid.innerHTML = html
    elEmpty.hidden = list.length > 0
    elCount.textContent = '当前 ' + list.length + ' 个 / 共 ' + ICON_DATA.length + ' 个'
  }

  function renderDock() {
    elPickedCount.textContent = state.picked.length + ' / ' + ICON_DATA.length
    if (!state.picked.length) {
      elPicked.innerHTML = '<span class="pk-picked-hint">还没有选择图标 —— 点击图标卡片加入，卡片右上角可直接复制名称。</span>'
    } else {
      var html = ''
      for (var i = 0; i < state.picked.length; i++) {
        var icon = ICON_MAP[state.picked[i]]
        if (!icon) continue
        html +=
          '<span class="pk-pill" title="' +
          icon.z +
          ' · ' +
          icon.n +
          '">' +
          svgOf(icon, 'outline', 16) +
          icon.z +
          '<span class="pk-pill-remove" role="button" aria-label="移除 ' +
          icon.n +
          '" data-remove="' +
          icon.n +
          '">' +
          CLOSE_ICON +
          '</span></span>'
      }
      elPicked.innerHTML = html
    }
    var disabled = state.picked.length === 0
    Array.prototype.forEach.call(document.querySelectorAll('[data-needs-pick]'), function (button) {
      button.disabled = disabled
    })
  }

  function renderAll() {
    renderChips()
    renderGrid()
    renderDock()
    Array.prototype.forEach.call(document.querySelectorAll('[data-variant]'), function (button) {
      button.setAttribute('aria-pressed', String(button.getAttribute('data-variant') === state.variant))
    })
    Array.prototype.forEach.call(document.querySelectorAll('[data-size]'), function (button) {
      button.setAttribute('aria-pressed', String(Number(button.getAttribute('data-size')) === state.size))
    })
    document.getElementById('picked-only').setAttribute('aria-pressed', String(state.pickedOnly))
  }

  /* ---------------- 提示 ---------------- */
  var toastTimer = 0
  function toast(text) {
    elToast.innerHTML =
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12l5 5 9-9"/></svg><span>' +
      text +
      '</span>'
    elToast.classList.add('is-visible')
    window.clearTimeout(toastTimer)
    toastTimer = window.setTimeout(function () {
      elToast.classList.remove('is-visible')
    }, 1800)
  }

  /* ---------------- 剪贴板 / 下载 ---------------- */
  function copyText(text, tip) {
    function done() {
      toast(tip || '已复制到剪贴板')
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done, function () {
        legacyCopy(text, done)
      })
      return
    }
    legacyCopy(text, done)
  }

  function legacyCopy(text, done) {
    var area = document.createElement('textarea')
    area.value = text
    area.setAttribute('readonly', '')
    area.style.position = 'fixed'
    area.style.top = '-1000px'
    document.body.appendChild(area)
    area.select()
    try {
      document.execCommand('copy')
      done()
    } catch (error) {
      toast('浏览器不允许自动复制，请手动选择文本')
    }
    document.body.removeChild(area)
  }

  function download(filename, text, mime) {
    var blob = new Blob([text], { type: mime || 'application/json;charset=utf-8' })
    var url = URL.createObjectURL(blob)
    var link = document.createElement('a')
    link.href = url
    link.download = filename
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    window.setTimeout(function () {
      URL.revokeObjectURL(url)
    }, 1000)
  }

  function pickedIcons() {
    return state.picked.map(function (name) {
      return ICON_MAP[name]
    }).filter(Boolean)
  }

  function stamp() {
    var d = new Date()
    function pad(n) {
      return n < 10 ? '0' + n : String(n)
    }
    return d.getFullYear() + pad(d.getMonth() + 1) + pad(d.getDate()) + '-' + pad(d.getHours()) + pad(d.getMinutes())
  }

  function categoryLabel(id) {
    for (var i = 0; i < ICON_CATEGORIES.length; i++) {
      if (ICON_CATEGORIES[i].id === id) return ICON_CATEGORIES[i].label
    }
    return id
  }

  /* ---------------- 选择 ---------------- */
  function toggle(name) {
    var at = state.picked.indexOf(name)
    if (at >= 0) state.picked.splice(at, 1)
    else state.picked.push(name)
    save()
    renderGrid()
    renderDock()
  }

  /* ---------------- 事件 ---------------- */
  elGrid.addEventListener('click', function (event) {
    var copyHit = event.target.closest('.pk-card-copy')
    var card = event.target.closest('.pk-card')
    if (!card) return
    var name = card.getAttribute('data-name')
    if (copyHit) {
      event.stopPropagation()
      copyText(name, '已复制图标名 ' + name)
      return
    }
    toggle(name)
  })

  elGrid.addEventListener('dblclick', function (event) {
    var card = event.target.closest('.pk-card')
    if (!card) return
    var name = card.getAttribute('data-name')
    copyText(name, '已复制图标名 ' + name)
  })

  elChips.addEventListener('click', function (event) {
    var chip = event.target.closest('.pk-chip')
    if (!chip) return
    state.cat = chip.getAttribute('data-cat')
    renderChips()
    renderGrid()
  })

  elPicked.addEventListener('click', function (event) {
    var hit = event.target.closest('[data-remove]')
    if (!hit) return
    toggle(hit.getAttribute('data-remove'))
  })

  elSearch.addEventListener('input', function () {
    state.q = elSearch.value
    renderGrid()
  })

  Array.prototype.forEach.call(document.querySelectorAll('[data-variant]'), function (button) {
    button.addEventListener('click', function () {
      state.variant = button.getAttribute('data-variant')
      save()
      renderChips()
      renderGrid()
      renderAll()
    })
  })

  Array.prototype.forEach.call(document.querySelectorAll('[data-size]'), function (button) {
    button.addEventListener('click', function () {
      state.size = Number(button.getAttribute('data-size'))
      save()
      renderGrid()
      renderAll()
    })
  })

  document.getElementById('picked-only').addEventListener('click', function () {
    state.pickedOnly = !state.pickedOnly
    renderGrid()
    renderAll()
  })

  document.getElementById('theme').addEventListener('click', function () {
    state.theme = state.theme === 'dark' ? 'light' : 'dark'
    document.documentElement.setAttribute('data-theme', state.theme)
    save()
  })

  document.getElementById('copy-names').addEventListener('click', function () {
    copyText(pickedIcons().map(function (icon) { return icon.n }).join('\n'), '已复制 ' + state.picked.length + ' 个图标名')
  })

  document.getElementById('copy-component').addEventListener('click', function () {
    var text = pickedIcons().map(function (icon) { return '<Icon name="' + icon.n + '" />' }).join('\n')
    copyText(text, '已复制 ' + state.picked.length + ' 行组件写法')
  })

  document.getElementById('copy-svg').addEventListener('click', function () {
    var text = pickedIcons().map(function (icon) { return standaloneSvg(icon, state.variant, 24) }).join('\n\n')
    copyText(text, '已复制 ' + state.picked.length + ' 段 SVG')
  })

  function exportPayload() {
    return pickedIcons().map(function (icon) {
      return {
        name: icon.n,
        zh: icon.z,
        category: icon.c,
        categoryLabel: categoryLabel(icon.c),
        keywords: icon.k,
        aliases: icon.a,
        hasFilled: Boolean(icon.f),
        outline: icon.o,
        filled: icon.f || null,
        svg: standaloneSvg(icon, 'outline', 24),
        svgFilled: icon.f ? standaloneSvg(icon, 'filled', 24) : null,
      }
    })
  }

  document.getElementById('copy-json').addEventListener('click', function () {
    copyText(JSON.stringify(exportPayload(), null, 2), '已复制 JSON 数据')
  })

  document.getElementById('export-json').addEventListener('click', function () {
    var payload = exportPayload()
    download('交通帮图标-' + payload.length + '个-' + stamp() + '.json', JSON.stringify(payload, null, 2))
    toast('已导出 ' + payload.length + ' 个图标的 JSON')
  })

  document.getElementById('clear').addEventListener('click', function () {
    if (!state.picked.length) return
    state.picked = []
    save()
    renderGrid()
    renderDock()
    toast('已清空选择')
  })

  document.addEventListener('keydown', function (event) {
    var typing = /^(INPUT|TEXTAREA)$/.test(document.activeElement.tagName)
    if (event.key === '/' && !typing) {
      event.preventDefault()
      elSearch.focus()
      return
    }
    if (event.key === 'Escape') {
      if (typing) {
        elSearch.value = ''
        state.q = ''
        elSearch.blur()
        renderGrid()
      } else if (state.pickedOnly) {
        state.pickedOnly = false
        renderGrid()
        renderAll()
      }
    }
  })

  /* ---------------- 启动 ---------------- */
  var ICON_MAP = {}
  ICON_DATA.forEach(function (icon) {
    ICON_MAP[icon.n] = icon
  })

  load()
  document.documentElement.setAttribute('data-theme', state.theme)
  document.getElementById('meta').textContent =
    ICON_DATA.length + ' 个图标 · ' + ICON_CATEGORIES.length + ' 个分类 · 生成于 ' + BUILD_META.time
  renderAll()
})()
