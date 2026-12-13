/* =========================================================
   Sidebar (mobile) + scroll-spy
   ========================================================= */
const sidebar = document.getElementById('sidebar');
const sidebarOverlay = document.getElementById('sidebarOverlay');
const navLinks = [...document.querySelectorAll('.nav-link')];
const sections = [...document.querySelectorAll('.content-section')];
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function openSidebar() {
    sidebar.classList.add('open');
    sidebarOverlay.classList.add('active');
    document.body.style.overflow = 'hidden';
}

function closeSidebar() {
    sidebar.classList.remove('open');
    sidebarOverlay.classList.remove('active');
    document.body.style.overflow = '';
}

document.getElementById('sidebarToggle').addEventListener('click', openSidebar);
document.getElementById('sidebarCloseInner').addEventListener('click', closeSidebar);
sidebarOverlay.addEventListener('click', closeSidebar);

const isMobile = () => window.innerWidth <= 900;

navLinks.forEach(link => {
    link.addEventListener('click', () => {
        if (isMobile()) closeSidebar();
    });
});

function updateActive() {
    const offset = isMobile() ? 120 : 160;
    const y = window.scrollY + offset;
    let current = sections[0].id;
    sections.forEach(s => { if (s.offsetTop <= y) current = s.id; });

    // The last section is short and can't reach the trigger line
    if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) {
        current = sections[sections.length - 1].id;
    }
    navLinks.forEach(l => l.classList.toggle('active', l.getAttribute('href') === `#${current}`));
}

window.addEventListener('scroll', updateActive, { passive: true });
window.addEventListener('resize', () => {
    if (!isMobile()) closeSidebar();
    updateActive();
});
updateActive();

const yearEl = document.getElementById('year');
if (yearEl) yearEl.textContent = new Date().getFullYear();


/* =========================================================
   Hero terminal: types `neofetch` on load, then it's interactive.
   Click a command chip, type a command, or press ` to focus it.
   ========================================================= */
(() => {
    const body = document.getElementById('termBody');
    const output = document.getElementById('termOutput');
    const form = document.getElementById('termForm');
    const input = document.getElementById('termInput');
    const chips = document.getElementById('termChips');
    if (!body || !input) return;

    const LINKS = {
        github: 'https://github.com/Hemanth2332',
        linkedin: 'https://www.linkedin.com/in/hemanthrajakumar/',
        resume: 'assets/Hemanth_KR_AI_Data_Engineer_Resume.pdf',
        email: 'mailto:ktrhemanthh@gmail.com',
        sandbox: 'https://github.com/Hemanth2332/agent-docker-sandbox',
        tuitify: 'https://github.com/Hemanth2332/tuitify',
        rembg: 'https://github.com/Hemanth2332/rembg',
        pix2pix: 'https://github.com/Hemanth2332/pix2pix-recreation',
        bert: 'https://github.com/Hemanth2332/fine-tuning-bert-on-fine-food',
        'support-agent': 'https://github.com/Hemanth2332/AI-Customer-Support-Agent',
        gan: 'https://github.com/Hemanth2332/Spectral_Aware_GAN',
    };

    const SECTIONS = ['about', 'experience', 'systems', 'projects', 'skills', 'education', 'contact'];

    const escapeHtml = (s) => s.replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    const link = (key, label) => `<a href="${LINKS[key]}" target="_blank" rel="noopener">${label || LINKS[key].replace(/^mailto:|^https:\/\/(www\.)?/, '')}</a>`;

    function print(html) {
        const pre = document.createElement('pre');
        pre.innerHTML = html;
        output.appendChild(pre);
        scrollToBottom();
    }

    function scrollToBottom() {
        body.scrollTop = body.scrollHeight;
    }

    const NEOFETCH_LOGO = [
        '        /\\        ',
        '       /  \\       ',
        '      /\\   \\      ',
        '     /      \\     ',
        '    /   ,,   \\    ',
        '   /   |  |  -\\   ',
        '  /_-\'\'    \'\'-_\\  ',
    ].join('\n');

    const timeAgo = (iso) => {
        const s = (Date.now() - new Date(iso).getTime()) / 1000;
        const units = [['y', 31536000], ['mo', 2592000], ['d', 86400], ['h', 3600], ['m', 60]];
        for (const [u, n] of units) if (s >= n) return `${Math.floor(s / n)}${u}`;
        return 'now';
    };

    const COMMANDS = {
        help: () => print(
`<span class="t-bold">things the page can't show you</span>
  <span class="t-green">github</span>         my latest repos, fetched live
  <span class="t-green">neofetch</span>       system info, obviously
<span class="t-bold">getting around</span>
  <span class="t-green">ls</span>             list sections
  <span class="t-green">cd</span> <span class="t-mute">&lt;section&gt;</span>   jump to a section
  <span class="t-green">open</span> <span class="t-mute">&lt;name&gt;</span>    github · linkedin · resume · email · sandbox ...
  <span class="t-green">clear</span>          clear the screen
<span class="t-dim">there are a few hidden ones too. ↑/↓ history, tab completes.</span>`),

        whoami: () => print('hemanth'),

        neofetch: () => print(
`<div class="t-neofetch"><span class="t-logo">${escapeHtml(NEOFETCH_LOGO)}</span><span><span class="t-bold">hemanth</span>@<span class="t-bold">arch</span>
<span class="t-dim">------------</span>
<span class="t-blue">OS</span>       Arch Linux x86_64 <span class="t-dim">(btw)</span>
<span class="t-blue">Host</span>     hemanth2332.github.io
<span class="t-blue">Shell</span>    bash
<span class="t-blue">Langs</span>    Python, SQL, Go
<span class="t-blue">Uptime</span>   ${new Date().getFullYear() - 2022} years of writing code
<span class="t-blue">Focus</span>    data engineering, AI agents</span></div>`),

        ls: () => print(SECTIONS.map(s => `<span class="t-blue">${s}/</span>`).join('  ')),

        github: async () => {
            print('<span class="t-dim">fetching github.com/Hemanth2332 …</span>');
            try {
                const res = await fetch('https://api.github.com/users/Hemanth2332/repos?sort=pushed&per_page=6', {
                    headers: { Accept: 'application/vnd.github+json' },
                });
                if (!res.ok) throw new Error(res.status === 403 ? 'rate limited' : `HTTP ${res.status}`);
                const repos = (await res.json()).filter(r => !r.fork);
                if (!repos.length) throw new Error('no public repos');
                const top = repos.slice(0, 6);
                const nameW = Math.max(...top.map(r => r.name.length)) + 2;
                print(top.map(r => {
                    const pad = ' '.repeat(nameW - r.name.length);
                    const lang = escapeHtml(r.language || '—').padEnd(8);
                    const stars = `★${r.stargazers_count}`.padEnd(5);
                    return `<a href="${escapeHtml(r.html_url)}" target="_blank" rel="noopener"><span class="t-violet">${escapeHtml(r.name)}</span></a>${pad}${lang}${stars}<span class="t-dim">${timeAgo(r.pushed_at)}</span>`;
                }).join('\n'));
            } catch (err) {
                print(`<span class="t-red">github: ${escapeHtml(err.message)}</span> <span class="t-dim">— see ${link('github')}</span>`);
            }
        },

        contact: () => print(
`<span class="t-blue">email</span>     ${link('email')}
<span class="t-blue">linkedin</span>  ${link('linkedin')}`),
        cd: (arg) => {
            const target = (arg || '').replace(/\/$/, '').replace(/^\.\//, '');
            if (!target || target === '~') { print('<span class="t-dim">already home.</span>'); return; }
            if (target === '..') { print('<span class="t-dim">you can\'t leave. this is the whole website.</span>'); return; }
            if (!SECTIONS.includes(target)) { print(`<span class="t-red">cd: no such section: ${escapeHtml(target)}</span>`); return; }
            const navLink = document.querySelector(`.nav-link[href="#${target}"]`);
            if (navLink) navLink.click();
        },

        open: (arg) => {
            const key = (arg || '').toLowerCase();
            if (!LINKS[key]) {
                print(`<span class="t-red">open: unknown target '${escapeHtml(arg || '')}'</span>\n<span class="t-dim">try: ${Object.keys(LINKS).join(', ')}</span>`);
                return;
            }
            print(`<span class="t-dim">opening ${key}…</span>`);
            window.open(LINKS[key], '_blank', 'noopener');
        },

        sudo: () => print('<span class="t-red">hemanth is not in the sudoers file. This incident will be reported.</span>'),

        pacman: (arg) => {
            if (/-Syu/.test(arg || '')) {
                print(
`<span class="t-bold">:: Synchronizing package databases...</span>
 core is up to date
 extra is up to date
<span class="t-bold">:: Starting full system upgrade...</span>
 there is nothing to do. <span class="t-dim">(this time.)</span>`);
            } else {
                print('<span class="t-dim">usage: pacman -Syu</span>');
            }
        },

        vim: () => print('<span class="t-dim">you are now trapped. just kidding — try <span class="t-green">clear</span>.</span>'),
        rm: () => print('<span class="t-red">nice try.</span>'),
        echo: (arg) => print(escapeHtml(arg || '')),
        date: () => print(new Date().toString()),
        clear: () => { output.innerHTML = ''; },
        exit: () => print('<span class="t-dim">there is no escape. this terminal lives here now.</span>'),
    };
    COMMANDS.about = COMMANDS.whoami;
    COMMANDS.man = COMMANDS.help;

    const history = [];
    let historyIndex = 0;

    function run(raw) {
        const line = raw.trim();
        print(`<span class="t-green">hemanth@arch</span>:<span class="t-blue">~</span>$ ${escapeHtml(raw)}`);
        if (!line) return;
        history.push(line);
        historyIndex = history.length;

        const [cmd, ...rest] = line.split(/\s+/);
        const arg = rest.join(' ');
        const fn = COMMANDS[cmd.toLowerCase()];
        if (fn) fn(arg);
        else print(`<span class="t-red">${escapeHtml(cmd)}: command not found</span> <span class="t-dim">— try <span class="t-green">help</span></span>`);
    }

    function runAndScroll(cmd) {
        run(cmd);
        scrollToBottom();
    }

    // Intro: greet, then "type" whoami so visitors see it's alive
    print(`<span class="t-dim">Last login: ${new Date().toDateString()} on tty1</span>`);
    let introDone = false;

    function finishIntro() {
        if (introDone) return;
        introDone = true;
        input.value = '';
        input.placeholder = 'try help';
    }

    if (reduceMotion) {
        runAndScroll('neofetch');
        finishIntro();
    } else {
        const text = 'neofetch';
        let i = 0;
        setTimeout(function typeNext() {
            if (introDone) return;
            input.value = text.slice(0, ++i);
            if (i < text.length) {
                setTimeout(typeNext, 90 + Math.random() * 60);
            } else {
                setTimeout(() => {
                    if (introDone) return;
                    input.value = '';
                    runAndScroll(text);
                    finishIntro();
                }, 350);
            }
        }, 900);
    }

    chips.addEventListener('click', (e) => {
        const btn = e.target.closest('button[data-cmd]');
        if (!btn) return;
        finishIntro();
        runAndScroll(btn.dataset.cmd);
    });

    input.addEventListener('focus', finishIntro);

    form.addEventListener('submit', (e) => {
        e.preventDefault();
        run(input.value);
        input.value = '';
        scrollToBottom();
    });

    input.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowUp') {
            e.preventDefault();
            if (historyIndex > 0) input.value = history[--historyIndex];
        } else if (e.key === 'ArrowDown') {
            e.preventDefault();
            if (historyIndex < history.length - 1) input.value = history[++historyIndex];
            else { historyIndex = history.length; input.value = ''; }
        } else if (e.key === 'Tab') {
            e.preventDefault();
            const parts = input.value.split(' ');
            const pool = parts.length === 1 ? Object.keys(COMMANDS)
                : parts[0] === 'cd' ? SECTIONS
                : parts[0] === 'open' ? Object.keys(LINKS) : [];
            const last = parts[parts.length - 1];
            const matches = pool.filter(c => c.startsWith(last));
            if (matches.length === 1) {
                parts[parts.length - 1] = matches[0];
                input.value = parts.join(' ') + (parts.length === 1 ? ' ' : '');
            } else if (matches.length > 1) {
                print(matches.join('  '));
                scrollToBottom();
            }
        } else if (e.key === 'l' && e.ctrlKey) {
            e.preventDefault();
            output.innerHTML = '';
        }
    });

    body.addEventListener('click', () => {
        if (!window.getSelection().toString()) input.focus();
    });

    document.addEventListener('keydown', (e) => {
        const typing = /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement.tagName);
        if (e.key === '`' && !typing) {
            e.preventDefault();
            window.scrollTo({ top: 0, behavior: 'smooth' });
            input.focus({ preventScroll: true });
        } else if (e.key === 'Escape' && document.activeElement === input) {
            input.blur();
        }
    });
})();


/* =========================================================
   Systems tabs
   ========================================================= */
(() => {
    const tabs = [...document.querySelectorAll('.systems-tab')];
    if (!tabs.length) return;

    function select(tab) {
        tabs.forEach(t => {
            const on = t === tab;
            t.classList.toggle('active', on);
            t.setAttribute('aria-selected', String(on));
            t.tabIndex = on ? 0 : -1;
            const panel = document.getElementById(t.getAttribute('aria-controls'));
            panel.hidden = !on;
            panel.classList.toggle('active', on);
        });
    }

    tabs.forEach((tab, i) => {
        tab.addEventListener('click', () => select(tab));
        tab.addEventListener('keydown', (e) => {
            if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
            e.preventDefault();
            const next = tabs[(i + (e.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length];
            next.focus();
            select(next);
        });
    });
})();
