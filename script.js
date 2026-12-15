
// InstaFriends - Frontend starter

const $ = (id) => document.getElementById(id);

// Login and Signup screen switching

$("showSignup").addEventListener("click", (e) => {
    e.preventDefault();
    $("loginForm").classList.add("hidden");
    $("signupForm").classList.remove("hidden");
    $("authMessage").textContent = "";
});

$("showLogin").addEventListener("click", (e) => {
    e.preventDefault();
    $("signupForm").classList.add("hidden");
    $("loginForm").classList.remove("hidden");
    $("authMessage").textContent = "";
});

// Navigation

function showPage(page) {
    document.querySelectorAll(".page").forEach(section => {
        section.classList.add("hidden");
    });

    const selectedPage = $(page + "Page");

    if (selectedPage) {
        selectedPage.classList.remove("hidden");
    }

    document.querySelectorAll("[data-page]").forEach(btn => {
        btn.classList.toggle(
            "active",
            btn.dataset.page === page
        );
    });
}

document.querySelectorAll("[data-page]").forEach(button => {
    button.addEventListener("click", () => {
        showPage(button.dataset.page);
    });
});

// Demo posts - temporary browser-only data

function createPost(caption, imageURL) {
    const post = document.createElement("article");
    post.className = "post-card";

    const header = document.createElement("div");
    header.className = "post-header";

    const avatar = document.createElement("div");
    avatar.className = "avatar";
    avatar.textContent = "Y";

    const username = document.createElement("strong");
    username.textContent = "You";

    header.append(avatar, username);

    const content = document.createElement("div");
    content.className = "post-content";

    const actions = document.createElement("div");
    actions.className = "post-actions";

    const like = document.createElement("button");
    like.textContent = "♡";

    let liked = false;

    like.addEventListener("click", () => {
        liked = !liked;
        like.textContent = liked ? "♥" : "♡";
        like.style.color = liked ? "red" : "black";
    });

    const comment = document.createElement("button");
    comment.textContent = "💬";

    actions.append(like, comment);
    content.append(actions);

    if (caption) {
        const text = document.createElement("p");
        text.className = "post-caption";
        text.textContent = caption;
        content.append(text);
    }

    post.append(header);

    if (imageURL) {
        const media = document.createElement("img");
        media.className = "post-media";
        media.src = imageURL;
        media.alt = "Post image";
        post.append(media);
    }

    post.append(content);

    $("postsContainer").prepend(post);
}

// Create post

$("createPostBtn").addEventListener("click", () => {
    const caption = $("postCaption").value.trim();
    const file = $("postImage").files[0];

    if (!caption && !file) {
        alert("Please write something or select a photo.");
        return;
    }

    if (file && !file.type.startsWith("image/")) {
        alert("Currently this demo supports images only.");
        return;
    }

    const addPost = (url) => {
        createPost(caption, url);
        $("postCaption").value = "";
        $("postImage").value = "";
    };

    if (file) {
        const reader = new FileReader();

        reader.onload = () => addPost(reader.result);
        reader.readAsDataURL(file);
    } else {
        addPost("");
    }
});

// Temporary demo logout

$("logoutBtn").addEventListener("click", () => {
    alert("Real logout will be enabled after Supabase setup.");
});
