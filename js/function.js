const url = 'https://meta-api.mhamra148.workers.dev/api/v1'

function regestr() {
  const name = document.getElementById('Regestr-name-input').value
  const username = document.getElementById('Regestr-username-input').value
  const password = document.getElementById('Regestr-password-input').value
  const image = document.getElementById('Regestr-image-input').files[0]

  const formData = new FormData()
  formData.append("name", name)
  formData.append("username", username)
  formData.append("password", password)
  if (image) {
    formData.append("image", image)
  }

  axios.post(`${url}/register`, formData, {
    headers: {
      "Content-Type": "multipart/form-data",
    }
  })
  .then((response) => {
    // حفظ التوكن والمستخدم
    localStorage.setItem('token', response.data.token)
    localStorage.setItem('user', JSON.stringify(response.data.user))

    // إغلاق المودال
    const regestrModal = document.getElementById('Regestr-Modal')
    const modalInstance = bootstrap.Modal.getInstance(regestrModal)
    modalInstance.hide()

    // 🔥 تحديث الواجهة (الأهم)
    setupUe()

    alertModal('تم تسجيل مستخدم جديد بنجاح', 'success')
  })
  .catch((error) => {
    alertModal(error.response.data.message, 'danger')
  })
}

// ================= AUTH =================
function login() {
  const username = document.getElementById('username').value
  const password = document.getElementById('password').value

  axios.post(`${url}/login`, { username, password })
    .then(res => {
      localStorage.setItem('token', res.data.token)
      localStorage.setItem('user', JSON.stringify(res.data.user))

      bootstrap.Modal.getInstance(
        document.getElementById('Login-Modal')
      ).hide()

      setupUe()
      alertModal('تم تسجيل الدخول بنجاح', 'success')
    })
    .catch(err => {
      alertModal(err.response.data.message, 'danger')
    })
}

function logout() {
  localStorage.clear()
  setupUe()
  alertModal('تم تسجيل الخروج بنجاح', 'success')
}

// ================= UI =================
function setupUe() {
  const token = localStorage.getItem("token")

  const loginDiv = document.getElementById('login-div')
  const logoutDiv = document.getElementById('logout-div')
  const addBtn = document.getElementById('add-btn')
  const commentsIsDone = document.getElementById('commentsIsDone')
  const btnC = document.getElementById('btnC')
  const delet = document.getElementById('delete')
  const isProfile = document.getElementById('isProfile')
  
  if (token == null) {
    loginDiv.style.setProperty('display', 'flex', 'important')
    logoutDiv.style.setProperty('display', 'none', 'important')
    isProfile.style.setProperty('display', 'none', 'important')
    
    if (delet != null) {
      delet.style.setProperty('display', 'none', 'important')
    }
    if (btnC !=  null) {
      btnC.style.setProperty('display', 'none', 'important')
    }
    if (commentsIsDone != null) {
      commentsIsDone.style.setProperty('display', 'none', 'important')
    }
    if (addBtn != null) {
      addBtn.style.setProperty('display', 'none', 'important')
    }
  } else {
    loginDiv.style.setProperty('display', 'none', 'important')
    logoutDiv.style.setProperty('display', 'flex', 'important')
    isProfile.style.setProperty('display', 'flex', 'important')
    
    if (delet) {
      delet.style.setProperty('display', 'flex', 'important')
    }
    if (btnC) {
      btnC.style.setProperty('display', 'flex', 'important')
    }
    if (commentsIsDone) {
       commentsIsDone.style.setProperty('display', 'flex', 'important')
    }
    if (addBtn) {
      addBtn.style.setProperty('display', 'block', 'important')
    }
    const user = getCurrentUser()
    document.getElementById('nav-user').innerHTML = user.username
    
  let imgP =  document.getElementById('profile-img')
  let imgPU =  document.getElementById('portfoli-img-post')
  if (imgP != null && imgPU != null) {
    imgP.src = user.profile_image
    imgPU.src = user.profile_image
  }
  }
}

function getCurrentUser() {
  const user = localStorage.getItem('user')
  return user ? JSON.parse(user) : null
}


  // ===== Theme Toggle =====
function toggleTheme() {
  document.body.classList.toggle("dark-mode");

  // save mode
  if (document.body.classList.contains("dark-mode")) {
    localStorage.setItem("theme", "dark");
    document.querySelector(".theme-toggle").textContent = "☀️";
  } else {
    localStorage.setItem("theme", "light");
    document.querySelector(".theme-toggle").textContent = "🌙";
  }
}

// load saved theme
window.addEventListener("DOMContentLoaded", () => {
  const savedTheme = localStorage.getItem("theme");

  if (savedTheme === "dark") {
    document.body.classList.add("dark-mode");
    document.querySelector(".theme-toggle").textContent = "☀️";
  }
});


// ================= ALERT =================
function alertModal(message, type) {
  const alertLogin = document.getElementById('alertLogin')

  const wrapper = document.createElement('div')
  wrapper.className = `alert alert-${type} alert-dismissible`
  wrapper.innerHTML = `
    ${message}
    <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
  `
  alertLogin.append(wrapper)

  setTimeout(() => wrapper.remove(), 2000)
}

// ================= CREATE / UPDATE POST =================
function createPost() {
  let postId = document.getElementById('post-id-input').value
  let isCreate = postId == null || postId == ""

  const title = document.getElementById('create-title-input').value
  const body = document.getElementById('create-body-input').value
  const image = document.getElementById('create-image-post').files[0]

  const formData = new FormData()
  formData.append('title', title)
  formData.append('body', body)

  if (image) {
    formData.append('image', image)
  }

  let urlUC = ``

  // ===== CREATE =====
  if (isCreate) {
    urlUC = `${url}/posts`

    axios.post(urlUC, formData, {
      headers: {
        authorization: `Bearer ${localStorage.getItem('token')}`,
      }
    })
    .then(() => {
      bootstrap.Modal.getInstance(document.getElementById('create-post-Modal')).hide()
      alertModal('تم إنشاء منشور جديد بنجاح', 'success')
    
      if (window.posts) {
        currentPage = 1
        posts(true, 1)
      }
    
      if (window.profileUser) {
        profileUser()
      }
    })
    .catch(err => {
      alertModal(err.response.data.message, 'danger')
    })
  }

  // ===== UPDATE =====
  else {
    formData.append("_method", "put")
    urlUC = `${url}/posts/${postId}`

    axios.post(urlUC, formData, {
      headers: {
        authorization: `Bearer ${localStorage.getItem('token')}`,
      }
    })
    .then(() => {
      bootstrap.Modal.getInstance(document.getElementById('create-post-Modal')).hide()
      alertModal('تم تعديل المنشور بنجاح', 'success')
      currentPage = 1
      if (window.posts) {
        currentPage = 1
        posts(true, 1)
      }
      
      if (window.profileUser) {
        profileUser()
      }
    })
    .catch(err => {
      alertModal(err.response.data.message, 'danger')
    })
  }
}


// ================= OPEN UPDATE MODAL =================
function updateModal(postObject) {
  let post = JSON.parse(decodeURIComponent(postObject))
  
  document.getElementById("btn-CU-Post").innerHTML = 'Update'
  document.getElementById('update-modal-title').innerHTML = "Update Post"
  document.getElementById('post-id-input').value = post.id
  document.getElementById('create-title-input').value = post.title ?? ''
  document.getElementById('create-body-input').value = post.body ?? ''

  let postModal = new bootstrap.Modal(document.getElementById('create-post-Modal'), {})
  postModal.toggle()
}

function addPuttonClicik() {
  
  document.getElementById('create-image-post').value = ''
  document.getElementById("btn-CU-Post").innerHTML = 'Create'
  document.getElementById('update-modal-title').innerHTML = "Create Post"
  document.getElementById('post-id-input').value = ""
  document.getElementById('create-title-input').value = ""
  document.getElementById('create-body-input').value = ""

  let postModal = new bootstrap.Modal(document.getElementById('create-post-Modal'), {})
  postModal.toggle()
}

function deleteModal(postObject) {
  let post = JSON.parse(decodeURIComponent(postObject))
  
  document.getElementById('delete-input-id').value = post.id
  let postModal = new bootstrap.Modal(document.getElementById('delete-post-Modal'), {})
  postModal.toggle()
}


  function deletePost() {
    const postId = document.getElementById('delete-input-id').value
    axios.delete(`${url}/posts/${postId}`, {
      headers: {
        authorization: `Bearer ${localStorage.getItem('token')}`,
      }
    })
    .then(() => {
      bootstrap.Modal.getInstance(document.getElementById('delete-post-Modal')).hide()
      alertModal('تم حذف المنشور بنجاح', 'success')
      currentPage = 1
      if (window.posts) {
        currentPage = 1
        posts(true, 1)
      }
      
      if (window.profileUser) {
        profileUser()
      }
    })
    .catch(err => {
      alertModal(err.response.data.message, 'danger')
    })
  }
  
  // nav btn clicik profile
  function clickProfile() {
  const user = JSON.parse(localStorage.getItem("user"))
  const id = user.id
  window.location = `./profile.html?userId=${id}`
}
