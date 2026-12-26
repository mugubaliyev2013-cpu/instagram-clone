import axios from "axios";

export const API_HOST = "instagram-best-experience.p.rapidapi.com";
export const API_KEY = import.meta.env.VITE_RAPIDAPI_KEY || "";

export const instagramApi = axios.create({
  baseURL: `https://${API_HOST}`,
  timeout: 25000,
  headers: {
    "x-rapidapi-host": API_HOST,
    ...(API_KEY ? { "x-rapidapi-key": API_KEY } : {}),
  },
});

// Endpointlar foydalanuvchi yuborgan RapidAPI misollaridagi parametrlar asosida.
export const apiTools = [
  { id: "post", title: "Post ma'lumotlari", path: "/post", fields: [{ name: "shortcode", label: "Shortcode", value: "ClCV5rpuCvu" }] },
  { id: "story", title: "Story ma'lumotlari", path: "/story", fields: [{ name: "id", label: "Story ID", value: "3962752916565786712" }] },
  { id: "resolve-share", title: "Instagram share havolasini aniqlash", path: "/resolve_share", fields: [{ name: "url", label: "Instagram share URL", value: "https://www.instagram.com/share/reel/_beaXQNap" }] },
  { id: "media", title: "Media ma'lumotlari", path: "/media", fields: [{ name: "id", label: "Media ID", value: "2973035026875689966" }] },
  { id: "comments", title: "Post kommentlari", path: "/comments", fields: [{ name: "id", label: "Media ID", value: "3187376628778567444" }] },
  { id: "child-comments", title: "Javob kommentlari", path: "/inline_child_comments", fields: [{ name: "media_id", label: "Media ID", value: "4027451352870611812_25025320" }, { name: "comment_id", label: "Comment ID", value: "18120316217064566" }] },
  { id: "likers", title: "Post layk bosganlar", path: "/media_likers", fields: [{ name: "media_id", label: "Media ID", value: "2973035026875689966" }] },
  { id: "music-search", title: "Musiqa qidirish", path: "/music_search", fields: [{ name: "keyword", label: "Musiqa nomi", value: "gucci" }] },
  { id: "clip-music", title: "Reels musiqasi", path: "/clip_music", fields: [{ name: "source", label: "Source", value: "audio_cluster_id" }, { name: "music_id", label: "Music ID", value: "2828806217291288" }] },
  { id: "trending-music", title: "Trend musiqalar", path: "/trending_music", fields: [] },
  { id: "hashtag", title: "Hashtag qidirish", path: "/hashtag_search", fields: [{ name: "hashtag", label: "Hashtag", value: "lambo" }] },
  { id: "serp", title: "Instagram qidiruv natijalari", path: "/top_serp_graphql", fields: [{ name: "turn_id", label: "Turn ID", value: "1" }, { name: "query", label: "Qidiruv", value: "trees" }] },
  { id: "location-search", title: "Joy qidirish", path: "/location_search", fields: [{ name: "search_query", label: "Joy nomi", value: "eiffel tower" }] },
  { id: "location-info", title: "Joy ma'lumotlari", path: "/location/info", fields: [{ name: "location_id", label: "Location ID", value: "416687449" }] },
  { id: "location-media", title: "Joydagi postlar", path: "/location/medias/section", fields: [{ name: "section", label: "Section", value: "recent" }, { name: "location_id", label: "Location ID", value: "416687449" }] },
  { id: "location-hydrate", title: "Xarita joy ma'lumotlari", path: "/location/map/hydrate", fields: [{ name: "location_id", label: "Location ID", value: "416687449" }] },
  { id: "location-story-map", title: "Xaritadagi storylar", path: "/location/stories/map", fields: [{ name: "location_ids", label: "Location IDs", value: "214413140,416687449" }] },
  { id: "location-story-media", title: "Joy story media", path: "/location/stories/media", fields: [{ name: "reel_ids", label: "Reel IDs", value: "location:214413140:1734090672580" }] },
];
