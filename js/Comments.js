
const urlPrames = new URLSearchParams(window.location.search);
const id = urlPrames.get('postId')

async function getPost() {
    const response = await fetch(`${url}/posts/${id}`)
    const data = await response.json()
    const respons = data.data
    const userName = document.getElementById('name-user').innerHTML = respons.author.username
    const postTitle = respons.title ?? ''
    const comeents = respons.comments
   console.log(data)
   let contentComeents = ``
   
   for (const comeent of comeents) {
     contentComeents += 
      `
       <!-- ================= COMMENTS SECTION ================= -->
        <!-- هذا القسم مسؤول عن عرض التعليقات + إضافة تعليق جديد -->
        <div class="mt-4 comments-section">
          <!-- ========== SINGLE COMMENT ========== -->
          <!-- تعليق واحد -->
          <div class="d-flex align-items-start gap-2 mb-3">
            <!-- صورة صاحب التعليق -->
            <img
              class="rounded-circle imgProfile"
              src="${comeent.author.profile_image}"
              alt="comment user image"
            />
            <!-- محتوى التعليق -->
            <div class="flex-grow-1">
              <!-- اسم المستخدم -->
              <b class="d-block mt-2">${comeent.author.username}</b>
              <!-- نص التعليق -->
             <br>
              <hr>
              <p class="mb-0 body mt-3">
                ${comeent.body}
              </p>
            </div>
          </div>
          <!-- ========== END SINGLE COMMENT ========== -->
        </div>
        <!-- ================= END COMMENTS SECTION ================= -->
      `
   }
   
    const contentPost = `
     <div class="card">
       <div class="card-header">
          <img class="rounded-circle imgProfile" src="${respons.author.profile_image}" alt="" />
          <b>${respons.author.username}</b>
        </div>
        <div class="card-body">
          <img class="w-100" src="${respons.image}" alt="" >
          <h6 class="pt-1 main">${respons.created_at}</h6>
          <h5>${postTitle}</h5>
          <p>${respons.body}</p>
          <hr>
          <div>
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" class="bi bi-pen" viewBox="0 0 16 16">
               <path d="m13.498.795.149-.149a1.207 1.207 0 1 1 1.707 1.708l-.149.148a1.5 1.5 0 0 1-.059 2.059L4.854 14.854a.5.5 0 0 1-.233.131l-4 1a.5.5 0 0 1-.606-.606l1-4a.5.5 0 0 1 .131-.232l9.642-9.642a.5.5 0 0 0-.642.056L6.854 4.854a.5.5 0 1 1-.708-.708L9.44.854A1.5 1.5 0 0 1 11.5.796a1.5 1.5 0 0 1 1.998-.001m-.644.766a.5.5 0 0 0-.707 0L1.95 11.756l-.764 3.057 3.057-.764L14.44 3.854a.5.5 0 0 0 0-.708z"/>
            </svg>
            <span>(${respons.comments_count}) comments</span>
          </div>
        </div>
        <div>
          ${contentComeents}
          <!-- ========== ADD COMMENT INPUT ========== -->
          <!-- إدخال تعليق جديد -->
          <div id="commentsIsDone" class="d-flex align-items-center gap-2 mt-3">
            <!-- حقل كتابة التعليق -->
            <input
              id="comment-input"
              type="text"
              class="form-control"
              placeholder="Write a comment..."
            />
            <!-- زر الإرسال -->
            <button class="btn btn-primary" onclick="addComment()">
              <i class="bi bi-send"></i>
            </button>
          </div>
          <!-- ========== END ADD COMMENT INPUT ========== -->
        </div>
     </div>`
    let post = document.getElementById('post').innerHTML = contentPost
    setupUe()
}
getPost()

async function addComment() {
  const input = document.getElementById('comment-input')
  const body = input.value.trim()
  if (!body) return

  const token = localStorage.getItem('token')

  await axios.post(
    `${url}/posts/${id}/comments`,
    { body },
    {
      headers: {
        Authorization: `Bearer ${token}`
      }
    }
  ).catch((error) => {
     alertModal(error.response.data.message, 'danger')
  })
  input.value = ''
  getPost()
  // ============= Enter click fun ============ 
  document.getElementById('comment-input').addEventListener('keydown', e => {
    if (e.key === 'Enter') addComment()
  })
}