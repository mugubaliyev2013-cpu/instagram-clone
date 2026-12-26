import { useEffect, useMemo, useState } from "react";
import axios from "axios";
import ApiExplorer from "./components/ApiExplorer";
import {
  Home, Search, Compass, Clapperboard, Send, Heart, PlusSquare, Menu,
   MoreHorizontal, MessageCircle, Bookmark,  Image as ImageIcon,
  X,  Settings, User, Grid3X3, AtSign, LoaderCircle,
  RefreshCw, BadgeCheck
} from "lucide-react";

const API_HOST = "instagram-best-experience.p.rapidapi.com";
const API_KEY = import.meta.env.VITE_RAPIDAPI_KEY || "";
const api = axios.create({
  baseURL: `https://${API_HOST}`,
  headers: {
    "x-rapidapi-host": API_HOST,
    ...(API_KEY ? { "x-rapidapi-key": API_KEY } : {})
  },
  timeout: 20000
});

const initialPosts = [
  { id: 1, user: "natgeo", name: "National Geographic", avatar: "https://i.pravatar.cc/100?img=12", image: "https://images.unsplash.com/photo-1472396961693-142e6e269027?w=1000", location: "Wild nature", caption: "Tabiatning har bir lahzasi o‘ziga xos. 🌿", likes: 12840, comments: 324, time: "2 soat oldin", verified: true },
  { id: 2, user: "design.daily", name: "Design Daily", avatar: "https://i.pravatar.cc/100?img=5", image: "https://images.unsplash.com/photo-1497366754035-f200968a6e72?w=1000", location: "Creative studio", caption: "Yangi g‘oyalar uchun yangi muhit ✨", likes: 4210, comments: 87, time: "4 soat oldin" },
  { id: 3, user: "travel.world", name: "Travel World", avatar: "https://i.pravatar.cc/100?img=32", image: "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?w=1000", location: "Mountains", caption: "Sayohat — eng yaxshi ilhom manbai. 🏔️", likes: 9650, comments: 201, time: "1 kun oldin" }
];
const stories = [
  ["Your story", "https://i.pravatar.cc/100?img=11", true],
  ["natgeo", "https://i.pravatar.cc/100?img=12"],
  ["design.daily", "https://i.pravatar.cc/100?img=5"],
  ["travel.world", "https://i.pravatar.cc/100?img=32"],
  ["alex.dev", "https://i.pravatar.cc/100?img=13"],
  ["daily.art", "https://i.pravatar.cc/100?img=47"],
  ["music.life", "https://i.pravatar.cc/100?img=18"]
];
const fmt = n => new Intl.NumberFormat("en-US").format(n);

export default function App() {
  const [active, setActive] = useState("Home");
  const [posts, setPosts] = useState(initialPosts);
  const [liked, setLiked] = useState({});
  const [saved, setSaved] = useState({});
  const [commentOpen, setCommentOpen] = useState(null);
  const [commentText, setCommentText] = useState("");
  const [comments, setComments] = useState({});
  const [searchText, setSearchText] = useState("");
  const [searchResults, setSearchResults] = useState([]);
  const [searchLoading, setSearchLoading] = useState(false);
  const [searchError, setSearchError] = useState("");
  const [profile, setProfile] = useState(null);
  const [profileLoading, setProfileLoading] = useState(false);
  const [following, setFollowing] = useState([]);
  const [followingLoading, setFollowingLoading] = useState(false);
  const [showCreate, setShowCreate] = useState(false);
  const [newCaption, setNewCaption] = useState("");
  const [newImage, setNewImage] = useState("");
  const [toast, setToast] = useState("");
  const [mobileMenu, setMobileMenu] = useState(false);
  const [story, setStory] = useState(null);

  const notify = msg => { setToast(msg); window.clearTimeout(window.__igToast); window.__igToast = window.setTimeout(() => setToast(""), 2400); };
  const navItems = [
    [Home, "Home"], [Search, "Search"], [Compass, "Explore"], [Clapperboard, "Reels"],
    [Send, "Messages"], [Heart, "Notifications"], [PlusSquare, "Create"], [User, "Profile"]
  ];

  async function searchUsers(value = searchText) {
    const q = value.trim();
    if (!q) return;
    setActive("Search"); setSearchLoading(true); setSearchError(""); setSearchResults([]);
    if (!API_KEY) {
      setSearchError("RapidAPI kaliti kiritilmagan. .n fayliga VITE_RAPIDAPI_KEY=YOUR_KEY qo‘shing.");
      setSearchLoading(false); return;
    }
    try {
      const { data } = await api.get("/users_search", { params: { query: q } });
      const arr = Array.isArray(data) ? data : data.users || data.results || data.data || [];
      setSearchResults(arr);
      if (!arr.length) setSearchError("Natija topilmadi.");
    } catch (e) { setSearchError(e.response?.data?.message || "Qidiruvda xatolik. API endpoint yoki kalitni tekshiring."); }
    finally { setSearchLoading(false); }
  }

  async function loadProfile(username) {
    setActive("Profile"); setProfileLoading(true); setProfile(null);
    if (!API_KEY) { setProfile({ username, full_name: username, local: true }); setProfileLoading(false); return; }
    try {
      const { data } = await api.get("/profile", { params: { username } });
      setProfile(data.user || data.data || data);
    } catch (e) { setProfile({ username, full_name: username, error: "Profil API orqali olinmadi." }); }
    finally { setProfileLoading(false); }
  }

  async function loadFollowing() {
    setActive("Messages"); setFollowingLoading(true); setFollowing([]);
    if (!API_KEY) { notify("Following ro‘yxati uchun RapidAPI kalitini .env ga kiriting."); setFollowingLoading(false); return; }
    try {
      const { data } = await api.get("/following", { params: { query: "john", rank_token: "rank_token", order: "username", user_id: "4492656818" } });
      const arr = Array.isArray(data) ? data : data.users || data.following || data.data || [];
      setFollowing(arr);
    } catch (e) { notify("Following ma’lumotini yuklab bo‘lmadi."); }
    finally { setFollowingLoading(false); }
  }

  function toggleLike(id) { setLiked(p => ({ ...p, [id]: !p[id] })); }
  function addComment(id) {
    if (!commentText.trim()) return;
    setComments(p => ({ ...p, [id]: [...(p[id] || []), commentText.trim()] }));
    setCommentText("");
  }
  function publishPost() {
    if (!newImage.trim()) { notify("Avval rasm URL manzilini kiriting."); return; }
    setPosts(p => [{ id: Date.now(), user: "your_account", name: "Your account", avatar: "https://i.pravatar.cc/100?img=11", image: newImage, caption: newCaption, likes: 0, comments: 0, time: "Hozirgina" }, ...p]);
    setNewImage(""); setNewCaption(""); setShowCreate(false); setActive("Home"); notify("Postingiz joylandi!");
  }

  const visiblePosts = useMemo(() => active === "Saved" ? posts.filter(p => saved[p.id]) : posts, [active, posts, saved]);

  function Navigation() {
    return <aside className={`sidebar ${mobileMenu ? "mobile-open" : ""}`}>
      <div className="ig-logo" onClick={() => setActive("Home")}><span>Instagram</span></div>
      <nav>{navItems.map(([Icon, label]) => <button key={label} className={`nav-item ${active === label ? "selected" : ""}`} onClick={() => {
        setMobileMenu(false);
        if (label === "Create") setShowCreate(true);
        else if (label === "Messages") loadFollowing();
        else if (label === "Profile") loadProfile("your_account");
        else { setActive(label); if (label === "Search") setSearchResults([]); }
      }}><Icon size={24}/><span>{label}</span></button>)}
      <button className={`nav-item ${active === "Saved" ? "selected" : ""}`} onClick={() => {setActive("Saved");setMobileMenu(false);}}><Bookmark size={24}/><span>Saved</span></button></nav>
      <button className="nav-item more-item" onClick={() => notify("Menyu sozlamalari") }><Menu size={24}/><span>More</span></button>
      <div className="sidebar-account" onClick={() => loadProfile("your_account")}><img src="https://i.pravatar.cc/100?img=11"/><span>Your account</span></div>
    </aside>;
  }

  function Post({ post }) {
    const isLiked = !!liked[post.id], isSaved = !!saved[post.id];
    return <article className="post-card">
      <div className="post-header"><img className="avatar" src={post.avatar}/><div className="post-user"><b onClick={() => loadProfile(post.user)}>{post.user}{post.verified && <BadgeCheck size={14} fill="#3897f0" color="#3897f0"/>}</b><span>{post.location || post.time}</span></div><button className="icon-btn" onClick={() => notify("Post menyusi")}><MoreHorizontal/></button></div>
      <img className="post-image" src={post.image} onDoubleClick={() => toggleLike(post.id)} />
      <div className="post-actions"><div><button className={`action-icon ${isLiked ? "liked" : ""}`} onClick={() => toggleLike(post.id)}><Heart size={25} fill={isLiked ? "currentColor" : "none"}/></button><button className="action-icon" onClick={() => setCommentOpen(commentOpen === post.id ? null : post.id)}><MessageCircle size={25}/></button><button className="action-icon" onClick={() => notify("Post ulashish uchun havola nusxalandi")}><Send size={24}/></button></div><button className="action-icon" onClick={() => setSaved(p => ({...p,[post.id]:!p[post.id]}))}><Bookmark size={24} fill={isSaved ? "currentColor" : "none"}/></button></div>
      <div className="post-meta"><b>{fmt(post.likes + (isLiked ? 1 : 0))} likes</b><p><b>{post.user}</b> {post.caption}</p><button className="muted" onClick={() => setCommentOpen(commentOpen === post.id ? null : post.id)}>View all {post.comments + (comments[post.id]?.length || 0)} comments</button><small>{post.time}</small></div>
      {commentOpen === post.id && <div className="comment-box"><input value={commentText} onChange={e => setCommentText(e.target.value)} placeholder="Add a comment..."/><button onClick={() => addComment(post.id)}>Post</button></div>}
      {(comments[post.id] || []).map((c,i)=><div className="added-comment" key={i}><b>your_account</b> {c}</div>)}
    </article>;
  }

  return <div className="app">
    <Navigation/>
    <button className="mobile-menu" onClick={() => setMobileMenu(!mobileMenu)}><Menu/></button>
    <main className="main-content">
      {active === "Home" || active === "Saved" ? <div className="home-layout">
        <section className="feed">
          {active === "Home" && <div className="stories">{stories.map(([name, avatar, own])=><button className="story" key={name} onClick={() => own ? setShowCreate(true) : setStory({name,avatar})}><span className={`story-ring ${own ? "own" : ""}`}><img src={avatar}/>{own && <i>+</i>}</span><span>{name}</span></button>)}</div>}
          {active === "Saved" && <h2 className="section-heading">Saved posts</h2>}
          {visiblePosts.length ? visiblePosts.map(p => <Post post={p} key={p.id}/>) : <div className="empty-state"><Bookmark size={34}/><h2>No saved posts yet</h2><p>Saqlangan postlaringiz shu yerda ko‘rinadi.</p></div>}
        </section>
        <aside className="right-panel"><div className="account-switch"><img src="https://i.pravatar.cc/100?img=11"/><div><b>your_account</b><span>Your account</span></div><button onClick={() => notify("Hisob almashtirish")}>Switch</button></div><div className="suggest-title"><b>Suggested for you</b><button onClick={() => setActive("Explore")}>See All</button></div>{stories.slice(1,5).map(([name,avatar])=><div className="suggest-row" key={name}><img src={avatar}/><div><b>{name}</b><span>Suggested for you</span></div><button onClick={() => notify("Follow so‘rovi yuborildi")}>Follow</button></div>)}<p className="footer-note">About · Help · Press · API · Jobs · Privacy · Terms<br/>© 2026 INSTAGRAM CLONE</p></aside>
      </div> :
      active === "Search" ? <section className="page-panel"><h1>Search</h1><div className="search-bar"><Search/><input value={searchText} onChange={e=>setSearchText(e.target.value)} onKeyDown={e=>e.key==="Enter"&&searchUsers()} placeholder="Search users"/><button onClick={()=>{setSearchText("");setSearchResults([]);setSearchError("");}}><X/></button><button className="search-submit" onClick={()=>searchUsers()}>Search</button></div>{searchLoading ? <LoaderCircle className="spin"/> : searchError ? <div className="empty-state"><Search/><p>{searchError}</p></div> : <div className="user-results">{searchResults.map((u,i)=><div className="user-result" key={u.pk||u.id||i}><img src={u.profile_pic_url||u.profile_pic||`https://i.pravatar.cc/100?img=${i+20}`}/><div><b>{u.username||u.user?.username}</b><span>{u.full_name||u.user?.full_name}</span></div><button onClick={()=>loadProfile(u.username||u.user?.username)}>View profile</button></div>)}</div>}</section> :
      active === "Explore" ? <section className="page-panel"><h1>Explore</h1><div className="explore-grid">{[...posts,...posts].map((p,i)=><img key={i} src={p.image} onClick={()=>notify("Explore post")}/>)}</div><ApiExplorer /></section> :
      active === "Profile" ? <section className="page-panel profile-page">{profileLoading ? <LoaderCircle className="spin"/> : <><div className="profile-top"><img src={profile?.profile_pic_url||"https://i.pravatar.cc/150?img=11"}/><div><div className="profile-name"><h2>{profile?.username||"your_account"}</h2><button onClick={()=>notify("Profile editing")}>Edit profile</button><button onClick={()=>notify("Share profile")}>Share profile</button><Settings/></div><div className="profile-stats"><span><b>{profile?.media_count||posts.length}</b> posts</span><span><b>{profile?.follower_count||128}</b> followers</span><span><b>{profile?.following_count||95}</b> following</span></div><b>{profile?.full_name||"Your account"}</b><p>{profile?.biography||"Frontend developer ✨"}</p></div></div><div className="profile-tabs"><span><Grid3X3/> POSTS</span><span><AtSign/> TAGGED</span></div><div className="explore-grid">{posts.map(p=><img key={p.id} src={p.image}/>)}</div></>}</section> :
      active === "Messages" ? <section className="page-panel"><h1>Following</h1>{followingLoading ? <LoaderCircle className="spin"/> : following.length ? following.map((u,i)=><div className="user-result" key={u.pk||i}><img src={u.profile_pic_url||`https://i.pravatar.cc/100?img=${i+2}`}/><div><b>{u.username}</b><span>{u.full_name}</span></div><button onClick={()=>loadProfile(u.username)}>View profile</button></div>) : <div className="empty-state"><Send/><h2>Following list</h2><p>API orqali following ro‘yxatini yuklang.</p><button className="primary-btn" onClick={loadFollowing}> <RefreshCw size={16}/> Reload</button></div>}</section> :
      <section className="page-panel feature-page"><div className="feature-icon">{active==="Reels"?<Clapperboard/>:<Send/>}</div><h1>{active}</h1><p>{active==="Reels"?"Reels bo‘limi uchun video kontent ulash imkoniyati keyingi bosqichda qo‘shiladi.":"Instagram uslubidagi bo‘lim. Xabar yuborish uchun profilni tanlang."}</p><button className="primary-btn" onClick={()=>setActive("Home")}>Go to Home</button></section>}
    </main>
    {showCreate && <div className="modal-backdrop" onClick={()=>setShowCreate(false)}><div className="modal" onClick={e=>e.stopPropagation()}><header><button onClick={()=>setShowCreate(false)}><X/></button><b>Create new post</b><button className="share-btn" onClick={publishPost}>Share</button></header><div className="create-content"><ImageIcon size={46}/><h2>Add a photo</h2><input value={newImage} onChange={e=>setNewImage(e.target.value)} placeholder="Image URL (https://...)"/><textarea value={newCaption} onChange={e=>setNewCaption(e.target.value)} placeholder="Write a caption..."/></div></div></div>}
    {story && <div className="story-viewer" onClick={()=>setStory(null)}><button className="story-close"><X/></button><div className="story-card"><div><img src={story.avatar}/><b>{story.name}</b></div><img src="https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?w=900"/></div></div>}
    {toast && <div className="toast">{toast}</div>}
  </div>;
}
