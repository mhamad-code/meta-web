setupUe() 
let currentPage = 1
let lastPage = 1
let isLoading = false

// ================= POSTS =================
async function posts(reload = true, page = 1) {
  if (isLoading) return
  isLoading = true

  try {
    const response = await fetch(`${url}/posts?limit=10&page=${page}`)
    const data = await response.json()

    lastPage = data.meta.last_page
    const postsData = data.data
console.log(postsData)
    if (reload) {
      document.getElementById('posts').innerHTML = ''
    }

    for (const po of postsData) {
      let user = getCurrentUser()
      let isMypost = user != null && po.author.id == user.id

      let buttonContent = ``
      if (isMypost) {
        buttonContent = `
          <button 
            id="btnC"
            class="btn btn-outline-success"
            onclick="event.stopPropagation(); updateModal('${encodeURIComponent(JSON.stringify(po))}')">
            edit
          </button>
          
          <button 
            id="delete"
            class="btn btn-outline-danger"
            onclick="event.stopPropagation(); deleteModal('${encodeURIComponent(JSON.stringify(po))}')">
            delete
          </button>
        `
      }

      const postTitle = po.title ?? ''

      const content = `
        <div class="card">
          <div class="card-header">
            <img class="rounded-circle imgProfile" onclick="profile(${po.author.id})" src="${po.author.profile_image}" />
            <b>${po.author.username}</b>
            <div class="btn-update">
            ${buttonContent}
            </div>
          </div>
          <div class="card-body" onclick="getComentPost(${po.id})">
            <img class="w-100" src="${po.image}">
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

      document.getElementById('posts').innerHTML += content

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

  } catch (error) {
    console.error('Promise Catch:', error)
  }

  isLoading = false
}

posts()

// ================= INFINITE SCROLL =================
window.addEventListener('scroll', () => {
  const endOfPage =
    window.innerHeight + window.pageYOffset >= document.body.offsetHeight - 100

  if (endOfPage && currentPage < lastPage && !isLoading) {
    currentPage++
    posts(false, currentPage)
  }
})

// ================= SKELETON LOADING =================
function showSkeletonLoading(count = 3) {
  const posts = document.getElementById("posts")
  posts.innerHTML = ""

  for (let i = 0; i < count; i++) {
    posts.innerHTML += `
      <div class="card">
        <div class="card-header">
          <div class="skeleton skeleton-avatar"></div>
          <div class="skeleton skeleton-text" style="width:120px"></div>
        </div>
        <div class="card-body">
          <div class="skeleton skeleton-image"></div>
          <div class="skeleton skeleton-text"></div>
          <div class="skeleton skeleton-text" style="width:80%"></div>
        </div>
      </div>
    `
  }
}

function hideSkeletonLoading(realPostsHTML) {
  document.getElementById("posts").innerHTML = realPostsHTML
}

showSkeletonLoading()

// ================= GO TO COMMENTS PAGE =================
function getComentPost(postId) {
  window.location = `./Comment.html?postId=${postId}`
}

function profile(userId) {
  window.location = `./profile.html?userId=${userId}`
}
