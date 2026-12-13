const API = 'https://meta-api.mhamra148.workers.dev/api/v1'
const $ = id => document.getElementById(id)
const token = localStorage.getItem('token')
const me = JSON.parse(localStorage.getItem('user') || 'null')
const theme = localStorage.getItem('theme') || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light')
document.documentElement.dataset.theme = theme

function signOut() { localStorage.removeItem('token'); localStorage.removeItem('user'); location.replace('auth.html') }
async function api(path, options = {}) {
  const res = await fetch(API + path, { ...options, headers: token ? { authorization: 'Bearer ' + token } : {} })
    .catch(() => { throw new Error('لا يوجد اتصال، حاول مجدداً') })
  const data = await res.json().catch(() => ({}))
  if (res.status === 401 && token) signOut()
  if (!res.ok) throw new Error(data.message || 'حدث خطأ')
  return data
}
async function send(button, work) {
  button.disabled = true
  $('error').textContent = ''
  try { await work() } catch (e) { $('error').textContent = e.message }
  button.disabled = false
}

if (document.body.dataset.page === 'auth') {
  if (token) location.replace('index.html')
  let register = false
  $('switch').onclick = () => {
    register = !register
    $('name').hidden = $('pic').hidden = !register
    $('name').required = register
    $('submit').textContent = register ? 'إنشاء الحساب' : 'تسجيل الدخول'
    $('switch').textContent = register ? 'لدي حساب' : 'إنشاء حساب جديد'
    $('error').textContent = ''
  }
  $('authForm').onsubmit = e => {
    e.preventDefault()
    send($('submit'), async () => {
      const values = { username: $('username').value.trim(), password: $('password').value }
      let body = JSON.stringify(values)
      if (register) {
        body = new FormData()
        for (const [k, v] of Object.entries({ ...values, name: $('name').value })) body.append(k, v)
        if ($('image').files[0]) body.append('image', $('image').files[0])
      }
      const out = await api(register ? '/register' : '/login', { method: 'POST', body })
      localStorage.setItem('token', out.token)
      localStorage.setItem('user', JSON.stringify(out.user))
      location.replace('index.html')
    })
  }
} else if (!token || !me) {
  signOut()
} else {
  feed()
}

function feed() {
  const esc = v => String(v ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`)
  const avatar = u => u.profile_image ? `<img class="avatar" src="${esc(u.profile_image)}" alt="" loading="lazy">` : '<i class="bi bi-person-circle avatar"></i>'
  const posts = new Map()
  let next = 1, last = 1, busy = false, editing = null

  const card = p => `<article data-id="${p.id}">
    <div class="head"><a href="profile.html?userId=${p.author.id}">${avatar(p.author)}<b>${esc(p.author.name || p.author.username)}</b></a>
    ${p.author.id === me.id ? '<span><button data-act="edit" aria-label="تعديل"><i class="bi bi-pencil"></i></button><button data-act="delete" aria-label="حذف"><i class="bi bi-trash"></i></button></span>' : ''}</div>
    ${typeof p.image === 'string' && p.image ? `<img class="photo" src="${esc(p.image)}" alt="" loading="lazy">` : ''}
    <div class="text" dir="auto"><h2>${esc(p.title)}</h2><p>${esc(p.body)}</p></div>
    <a class="comments" href="Comment.html?postId=${p.id}"><i class="bi bi-chat"></i> ${p.comments_count} تعليق</a>
    <small dir="ltr">${esc(p.created_at)}</small></article>`

  async function load() {
    if (busy || next > last) return
    busy = true
    try {
      const out = await api(`/posts?limit=8&page=${next}`)
      out.data.forEach(p => posts.set(p.id, p))
      $('feed').insertAdjacentHTML('beforeend', out.data.map(card).join(''))
      last = out.meta.last_page
      next++
      $('status').textContent = next <= last ? 'جارٍ التحميل…' : posts.size ? 'وصلت إلى النهاية' : 'لا توجد منشورات بعد. اضغط + وانشر أولها'
      watch.unobserve($('status')); watch.observe($('status'))
    } catch (e) { $('status').textContent = e.message + ' (اضغط لإعادة المحاولة)' }
    busy = false
  }
  const watch = new IntersectionObserver(([x]) => x.isIntersecting && load(), { rootMargin: '600px' })
  watch.observe($('status'))
  $('status').onclick = load

  function open(post) {
    editing = post
    $('postForm').reset()
    $('error').textContent = ''
    $('title').value = post?.title || ''
    $('body').value = post?.body || ''
    $('submit').textContent = post ? 'حفظ' : 'نشر'
    $('editor').showModal()
  }
  $('add').onclick = () => open(null)
  $('cancel').onclick = () => $('editor').close()
  $('postForm').onsubmit = e => {
    e.preventDefault()
    send($('submit'), async () => {
      const form = new FormData()
      form.append('title', $('title').value)
      form.append('body', $('body').value)
      if ($('image').files[0]) form.append('image', $('image').files[0])
      if (editing) form.append('_method', 'put')
      await api(editing ? `/posts/${editing.id}` : '/posts', { method: 'POST', body: form })
      location.reload()
    })
  }
  $('feed').onclick = async e => {
    const button = e.target.closest('[data-act]')
    if (!button) return
    const box = button.closest('article'), id = Number(box.dataset.id)
    if (button.dataset.act === 'edit') return open(posts.get(id))
    if (!confirm('حذف المنشور؟')) return
    try { await api(`/posts/${id}`, { method: 'DELETE' }); box.remove() } catch (err) { alert(err.message) }
  }
  $('me').href = `profile.html?userId=${me.id}`
  $('logout').onclick = signOut
  $('theme').onclick = () => {
    const t = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark'
    document.documentElement.dataset.theme = t
    localStorage.setItem('theme', t)
  }
}
