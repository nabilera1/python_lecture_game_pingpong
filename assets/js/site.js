{
  const { base, repo } = document.currentScript.dataset;
  const doc = document.querySelector('.doc');

  if (doc) {
    // 위키독스용 깃허브 절대 주소를 이 사이트의 페이지로 바꾼다.
    const blob = `https://github.com/${repo}/blob/main/`;
    for (const a of doc.querySelectorAll(`a[href^="${blob}"]`)) {
      const m = a.getAttribute('href').slice(blob.length).match(/^((?:pages|worksheets)\/.+)\.md(#.*)?$/);
      if (m) {
        a.href = `${base}${m[1]}.html${m[2] || ''}`;
        if (a.textContent === 'GitHub에서 보기') a.textContent = '바로 가기';
      }
    }

    for (const t of doc.querySelectorAll('table')) {
      const box = document.createElement('div');
      box.className = 'scroll'; t.replaceWith(box); box.append(t);
    }

    for (const pre of doc.querySelectorAll('.language-python pre, .language-bash pre')) {
      const b = document.createElement('button'), text = pre.innerText;
      b.type = 'button'; b.className = 'copy'; b.textContent = '복사';
      b.onclick = async () => {
        try { await navigator.clipboard.writeText(text); b.textContent = '복사했어요'; }
        catch { b.textContent = '복사하지 못했어요'; }
        setTimeout(() => { b.textContent = '복사'; }, 1600);
      };
      pre.parentElement.append(b);
    }

    const heads = [...doc.querySelectorAll('h2[id]')], side = document.querySelector('.onpage');
    if (heads.length > 2) {
      const p = document.createElement('p'); p.textContent = '이 페이지의 내용'; side.append(p);
      for (const h of heads) {
        const a = document.createElement('a');
        a.href = '#' + h.id; a.textContent = h.textContent; side.append(a);
      }
    }
  }

  // 좁은 화면에서는 목차를 접어 둔다.
  const menu = document.querySelector('.menu'), narrow = matchMedia('(max-width: 860px)');
  if (menu) {
    const fit = () => { menu.open = !narrow.matches; };
    fit(); narrow.addEventListener('change', fit);
    const here = menu.querySelector('[aria-current]'), side = document.querySelector('.side');
    if (here && !narrow.matches) side.scrollTop = here.offsetTop - side.clientHeight / 2;
  }
}
