
// ======================================
// INSTAFRIENDS - SUPABASE CONNECTION
// ======================================

const SUPABASE_URL = "https://nyzayyeessptqersipwe.supabase.co";

// Apni Publishable Key yahan paste karo
const SUPABASE_KEY = "sb_publishable_LH5YVdHYmT1_aq6rA1dNKw_9inALC4X";

const db = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_KEY
);

const $ = id => document.getElementById(id);

let currentUser = null;
let currentProfile = null;


// ======================================
// MESSAGE
// ======================================

function message(text, success = false) {
    $("authMessage").textContent = text;
    $("authMessage").style.color =
        success ? "green" : "#d62976";
}


// ======================================
// LOGIN / SIGNUP SCREEN
// ======================================

$("showSignup").addEventListener("click", e => {
    e.preventDefault();

    $("loginForm").classList.add("hidden");
    $("signupForm").classList.remove("hidden");

    message("");
});

$("showLogin").addEventListener("click", e => {
    e.preventDefault();

    $("signupForm").classList.add("hidden");
    $("loginForm").classList.remove("hidden");

    message("");
});


// ======================================
// SHOW WEBSITE
// ======================================

function showWebsite(profile) {

    currentProfile = profile;

    $("authScreen").classList.add("hidden");
    $("mainApp").classList.remove("hidden");
    $("mobileNav").classList.remove("hidden");

    $("welcomeUser").textContent =
        "Welcome, " + (profile.full_name || profile.username);

    $("profileName").textContent =
        profile.full_name || profile.username;

    $("profileUsername").textContent =
        "@" + profile.username;

    $("profileAvatar").textContent =
        (profile.full_name || profile.username)
        .charAt(0).toUpperCase();

    showPage("home");

    loadPosts();
}


// ======================================
// CHECK APPROVAL
// ======================================

async function checkApproval(user) {

    const { data: profile, error } = await db
        .from("insta_profiles")
        .select("*")
        .eq("user_id", user.id)
        .single();

    if (error || !profile) {
        await db.auth.signOut();
        message("Profile not found. Contact admin.");
        return;
    }

    if (profile.status !== "approved") {

        await db.auth.signOut();

        if (profile.status === "pending") {
            message("Your account is waiting for admin approval.");
        } else {
            message("Your account has not been approved.");
        }

        return;
    }

    currentUser = user;
    showWebsite(profile);
}


// ======================================
// SIGNUP
// ======================================

$("signupBtn").addEventListener("click", async () => {

    const name = $("signupName").value.trim();
    const username = $("signupUsername").value.trim().toLowerCase();
    const email = $("signupEmail").value.trim();
    const password = $("signupPassword").value;
    const invite = $("inviteCode").value.trim();

    if (!name || !username || !email || !password || !invite) {
        message("Please fill all fields.");
        return;
    }

    if (!/^[a-z0-9_]{3,20}$/.test(username)) {
        message("Username must be 3-20 characters.");
        return;
    }

    if (password.length < 8) {
        message("Password must contain at least 8 characters.");
        return;
    }

    $("signupBtn").disabled = true;
    message("Creating your account...", true);

    try {

        const { data, error } = await db.auth.signUp({
            email,
            password,
            options: {
                data: {
                    full_name: name,
                    username: username,
                    invite_code: invite
                }
            }
        });

        if (error) throw error;

        [     "signupName",     "signupUsername",     "signupEmail",     "signupPassword",     "inviteCode" ].forEach(id => {     const field = $(id);     if (field) field.value = ""; });

        $("signupForm").classList.add("hidden");
        $("loginForm").classList.remove("hidden");

        if (data.session) {
            await db.auth.signOut();
        }

        message(
            "Account created! Please confirm your email if requested. Your account needs admin approval.",
            true
        );

    } catch (error) {

        message(error.message);

    } finally {

        $("signupBtn").disabled = false;

    }
});


// ======================================
// LOGIN
// ======================================

$("loginBtn").addEventListener("click", async () => {

    const email = $("loginEmail").value.trim();
    const password = $("loginPassword").value;

    if (!email || !password) {
        message("Enter email and password.");
        return;
    }

    $("loginBtn").disabled = true;
    message("Logging in...", true);

    try {

        const { data, error } = await db.auth.signInWithPassword({
            email,
            password
        });

        if (error) throw error;

        await checkApproval(data.user);

    } catch (error) {

        message(error.message);

    } finally {

        $("loginBtn").disabled = false;

    }
});


// ======================================
// NAVIGATION
// ======================================

function showPage(page) {

    document.querySelectorAll(".page").forEach(section => {
        section.classList.add("hidden");
    });

    const selected = $(page + "Page");

    if (selected) {
        selected.classList.remove("hidden");
    }

    document.querySelectorAll("[data-page]").forEach(button => {
        button.classList.toggle(
            "active",
            button.dataset.page === page
        );
    });
}

document.querySelectorAll("[data-page]").forEach(button => {

    button.addEventListener("click", () => {
        showPage(button.dataset.page);
    });

});


// ======================================
// LOAD POSTS
// ======================================

async function loadPosts() {

    const container = $("postsContainer");

    container.textContent = "Loading posts...";

    const { data: posts, error } = await db
        .from("insta_posts")
        .select("*")
        .order("created_at", { ascending: false });

    if (error) {
        container.textContent = "Unable to load posts.";
        console.error(error);
        return;
    }

    container.replaceChildren();

    if (!posts.length) {
        container.textContent = "No posts yet!";
        return;
    }

    posts.forEach(post => {

        const card = document.createElement("article");
        card.className = "post-card";

        const caption = document.createElement("p");
        caption.className = "post-caption";
        caption.textContent = post.caption || "";

        const image = document.createElement("img");

        if (post.media_url) {
            image.src = post.media_url;
            image.className = "post-media";
            image.alt = "Post image";
            card.appendChild(image);
        }

        card.appendChild(caption);
        container.appendChild(card);

    });
}


// ======================================
// CREATE TEXT POST
// ======================================

$("createPostBtn").addEventListener("click", async () => {

    const caption = $("postCaption").value.trim();
    const file = $("postImage").files[0];

    if (!caption && !file) {
        alert("Write something first.");
        return;
    }

    if (file) {
        alert("Photo upload will be enabled after Storage setup.");
        return;
    }

    const { error } = await db
        .from("insta_posts")
        .insert({
            author_id: currentUser.id,
            caption: caption
        });

    if (error) {
        alert(error.message);
        return;
    }

    $("postCaption").value = "";

    loadPosts();

});


// ======================================
// LOGOUT
// ======================================

$("logoutBtn").addEventListener("click", async () => {

    const { error } = await db.auth.signOut();

    if (error) {
        alert(error.message);
        return;
    }

    currentUser = null;
    currentProfile = null;

    $("mainApp").classList.add("hidden");
    $("mobileNav").classList.add("hidden");
    $("authScreen").classList.remove("hidden");

    $("loginForm").classList.remove("hidden");
    $("signupForm").classList.add("hidden");

    message("Logged out successfully.", true);

});


// ======================================
// CHECK EXISTING SESSION
// ======================================

async function initializeApp() {

    $("authScreen").classList.remove("hidden");
    $("mainApp").classList.add("hidden");

    const { data, error } = await db.auth.getSession();

    if (error) {
        message(error.message);
        return;
    }

    if (data.session) {
        await checkApproval(data.session.user);
    }

}

initializeApp();
