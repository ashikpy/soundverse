// Real content from soundverse.ai, for the "made with Soundverse" section.
// Tracks: the site's Staff Picks feed (GET https://www.soundverse.ai/api/home/staff-picks).
// Prompts are the creators' own prompts, trimmed to one line where the original ran long.
// Videos: the two YouTube films embedded on the live landing page.

export type ShowcaseTrack = {
  id: string;
  title: string;
  user: string;
  duration: string;
  bpm: number;
  prompt: string;
  audio: string;
  art: string;
  plays: number;
};

export type ShowcaseVideo = {
  youtubeId: string;
  title: string;
  poster: string;
};

export const VIDEOS: ShowcaseVideo[] = [
  {
    youtubeId: "Mzw80fdZ_sc",
    title: "The Brand-New Soundverse | 2026: Your AI Music Team, Studio and Stage in One Place",
    poster: "https://i.ytimg.com/vi/Mzw80fdZ_sc/maxresdefault.jpg",
  },
  {
    youtubeId: "MjCmss9ubPA",
    title: "Introducing Soundverse AI Studio: Instruments, Effects and Real-Time Collaboration in Your Browser",
    poster: "https://i.ytimg.com/vi/MjCmss9ubPA/maxresdefault.jpg",
  },
];

const STORAGE = "https://storage.soundverse.ai";

export const TRACKS: ShowcaseTrack[] = [
  {
    id: "6a2a9c366f2b50794d2f36a8",
    title: "Whispers Beneath the Willow",
    user: "leannetaylor",
    duration: "2:53",
    bpm: 90,
    prompt: "A beautiful but sad song in 6/8 time. Piano, folky, country style, female voice.",
    audio: `${STORAGE}/audios/streaming/6a22a790346e0a5a2a6f0806/song_generate/6a2a9bf45432d700082fb443_20260611_113003.mp3`,
    art: `${STORAGE}/x-one/6a22a790346e0a5a2a6f0806/userData/album-arts/album_art_1781177320.webp`,
    plays: 5391,
  },
  {
    id: "69f3a4e330584078265ed2cd",
    title: "East Village Chronicles",
    user: "robby772",
    duration: "2:50",
    bpm: 96,
    prompt: "Hip-hop with a gritty East Village NYC feel, boom-bap beats, soulful undertones, storytelling flow.",
    audio: `${STORAGE}/audios/streaming/69add7e27750bfa29d034ab7/song_generate/69f3a48660e3a800092e94c9_20260430_185233.mp3`,
    art: `${STORAGE}/x-one/69add7e27750bfa29d034ab7/userData/album-arts/album_art_1777575045.webp`,
    plays: 4014,
  },
  {
    id: "69f3a5a3c126f21c37868ca8",
    title: "Kajra Beats and Heart Steals",
    user: "ritikasharma7209_hvnh8g",
    duration: "2:00",
    bpm: 128,
    prompt: "Aankhiya ke kajra, dilwa chura le. Chalelu jab tu, sabke hila de…",
    audio: `${STORAGE}/audios/streaming/69f3a34c9a0ffd3fc3b98701/song_generate/69f3a56bb48d40000a5a7ef8_20260430_185541.mp3`,
    art: `${STORAGE}/x-one/69f3a34c9a0ffd3fc3b98701/userData/album-arts/album_art_1777575272.webp`,
    plays: 6769,
  },
  {
    id: "69f3a32e4f897c5634dd014a",
    title: "Crépuscule Perdu",
    user: "wik3dbeats",
    duration: "2:39",
    bpm: 95,
    prompt: "Melodic French rap, summer melancholic. Soft guitar, ambient pads, light trap drums, smooth 808.",
    audio: `${STORAGE}/audios/streaming/69f3a2b0f4e19b841a4e8420/song_generate/69f3a2faa89d4c000a1ea59c_20260430_184511.mp3`,
    art: `${STORAGE}/x-one/69f3a2b0f4e19b841a4e8420/userData/album-arts/album_art_1777574647.webp`,
    plays: 4808,
  },
  {
    id: "6a2a9f0b40320f265035c5e8",
    title: "Giggle Therapy Breakdown",
    user: "soundbreak_rf",
    duration: "3:16",
    bpm: 131,
    prompt: "Dark comedic alt-pop/trap, unhinged sassy female vocals with evil giggles, heavy bass, twisted synths.",
    audio: `${STORAGE}/audios/streaming/68e7ad2730d5db0a37c57da0/song_generate/6a2a9ed125f0340009f2c4dc_20260611_114206.mp3`,
    art: `${STORAGE}/x-one/68e7ad2730d5db0a37c57da0/userData/album-arts/album_art_1781178053.webp`,
    plays: 4020,
  },
  {
    id: "69d97334113f534db9a660ef",
    title: "Echoes of a Fading Memory",
    user: "tadejvintar1_te0s22",
    duration: "3:26",
    bpm: 139,
    prompt: "Ambient song, built from instrumental repetitions. Experimental, dreamy and nostalgic.",
    audio: `${STORAGE}/audios/streaming/69d9728a2be30ea9473bfd70/song_generate/69d972c96a428b000cf08bd0_20260410_220122.mp3`,
    art: `${STORAGE}/x-one/69d9728a2be30ea9473bfd70/userData/album-arts/album_art_1775858375.webp`,
    plays: 5294,
  },
  {
    id: "69f3a3c3f91be74bc265a0aa",
    title: "Harbor Rhymes and Time Lines",
    user: "robby772",
    duration: "3:35",
    bpm: 118,
    prompt: "Old-school hip-hop with a maritime, historical feel. Boom-bap, vinyl scratches, cinematic atmosphere.",
    audio: `${STORAGE}/audios/streaming/69add7e27750bfa29d034ab7/song_generate/69f3a36d7a15430009aaf2fd_20260430_184745.mp3`,
    art: `${STORAGE}/x-one/69add7e27750bfa29d034ab7/userData/album-arts/album_art_1777574764.webp`,
    plays: 4549,
  },
  {
    id: "69d973264f99c72a73f21d86",
    title: "Concrete Jungle Anthem",
    user: "deandrecadely50_21wlhg",
    duration: "0:56",
    bpm: 106,
    prompt: "New York Drill, hip-hop, rap, trap.",
    audio: `${STORAGE}/audios/streaming/69d970be36e968e1714e02a7/song_generate/69d972f34913fe000da94eee_20260410_220109.mp3`,
    art: `${STORAGE}/x-one/69d970be36e968e1714e02a7/userData/album-arts/album_art_1775858416.webp`,
    plays: 1963,
  },
  {
    id: "6a2a9bdcc6c70c8cc3eac302",
    title: "Psychotic Therapy Session",
    user: "soundbreak_rf",
    duration: "3:17",
    bpm: 120,
    prompt: "Dark comedic alt-pop/trap, unhinged sassy female vocals, heavy bass, twisted synths, 98 BPM.",
    audio: `${STORAGE}/audios/streaming/68e7ad2730d5db0a37c57da0/song_generate/6a2a9b9b7fd50d000dd63f94_20260611_112832.mp3`,
    art: `${STORAGE}/x-one/68e7ad2730d5db0a37c57da0/userData/album-arts/album_art_1781177231.webp`,
    plays: 3466,
  },
  {
    id: "69f3a5096b2f625c6ce2333d",
    title: "Silent Battles Between Us",
    user: "megan241",
    duration: "2:59",
    bpm: 84,
    prompt: "“No birthday story is crazy, guys.” “Kevin, please!” A sibling group-chat roast, turned into a song.",
    audio: `${STORAGE}/audios/streaming/69f3a45def36868282c8dba3/song_generate/69f3a4c458dba6000e0e805e_20260430_185309.mp3`,
    art: `${STORAGE}/x-one/69f3a45def36868282c8dba3/userData/album-arts/album_art_1777575105.webp`,
    plays: 2990,
  },
];
