setupUe()

// ================= GET USER ID FROM URL =================
const params = new URLSearchParams(window.location.search)
const id = params.get('userId')

// ================= GO TO COMMENTS PAGE =================
function getComentPost(postId) {
  window.location = `Comment.html?postId=${postId}`
}

// ================= LOAD USER POSTS =================
async function profileUser() {

  // مسح البوستات القديمة قبل إعادة التحميل
  document.getElementById('user-posts').innerHTML = ""

  const urlp = `https://meta-api.mhamra148.workers.dev/api/v1/users/${id}/posts`
  const response = await fetch(urlp)
  const data = await response.json()
  const postsData = data.data
  const postsCount = postsData.length
  const userImg = data.data[0]?.author.profile_image || ''
  let commentsCount = 0
  console.log(postsData)
  // user img in profile 
  document.getElementById('profile-image').src = userImg
  // postsCount in html 
  document.getElementById('posts-count').innerHTML = postsCount
  for (const po of postsData) {
    commentsCount += po.comments_count
    document.getElementById('comments-count').innerHTML = commentsCount
    let user = getCurrentUser()
    let isMypost = user != null && po.author.id == user.id
    
    let buttonContent = ``

    // ===== SHOW EDIT + DELETE ONLY FOR OWNER =====
    if (isMypost) {
      buttonContent = `
        <button 
          class="btn btn-outline-success btn-sm"
          onclick="event.stopPropagation(); updateModal('${encodeURIComponent(JSON.stringify(po))}')">
          edit
        </button>

        <button 
          class="btn btn-outline-danger btn-sm"
          onclick="event.stopPropagation(); deleteModal('${encodeURIComponent(JSON.stringify(po))}')">
          delete
        </button>
      `
    }

    const postTitle = po.title ?? ''

    const content = `
      <div class="card mb-3">
        <div class="card-header d-flex justify-content-between align-items-center">
          <div>
            <img class="rounded-circle imgProfile"
                 src="${po.author.profile_image}"
                 style="width:40px;height:40px;object-fit:cover">
            <b>${po.author.username}</b>
          </div>

          <div class="d-flex gap-2">
            ${buttonContent}
          </div>
        </div>

        <div class="card-body" onclick="getComentPost(${po.id})" style="cursor:pointer">
          <img class="w-100 mb-2" src="${po.image}">
          <h6 class="pt-1 main">${po.created_at}</h6>
          <h5>${postTitle}</h5>
          <p>${po.body}</p>

          <hr>

          <div>
            <span>(${po.comments_count}) comments</span>
            <span id="post-tags-${po.id}"></span>
          </div>
        </div>
      </div>
    `

    document.getElementById('user-posts').innerHTML += content
    // ===== TAGS =====
    const tagsContainer = document.getElementById(`post-tags-${po.id}`)
    tagsContainer.innerHTML = ''

    for (const tag of po.tags) {
      tagsContainer.innerHTML += `
        <button class="btn btn-sm rounded-5"
          style="background: gray; color: #fff;">
          ${tag.name}
        </button>
      `
    }
  }
}
window.profileUser = profileUser
profileUser()

// ================= AFTER DELETE =================
// استدعها بعد نجاح الحذف
function refreshAfterDelete() {
  profileUser()
}

// ================= AFTER UPDATE =================
// استدعها بعد نجاح التعديل
function refreshAfterUpdate() {
  profileUser()
}