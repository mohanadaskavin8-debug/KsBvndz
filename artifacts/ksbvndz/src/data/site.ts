import silenceCover from '@assets/covers/silence-feels-louder.jpg';
import hatsImg from '@assets/covers/hats.jpg';
import carDinkImg from '@assets/covers/car-dink-open-mic.jpg';
import carDinkPt2Img from '@assets/covers/car-dink-pt2.jpg';
import blackSheepImg from '@assets/covers/black-sheep.jpg';
import fullaPillsImg from '@assets/covers/fulla-pills.jpg';
import closeToYouImg from '@assets/covers/close-to-you.jpg';
import warImg from '@assets/covers/war.jpg';
import freestyleOpenMicImg from '@assets/covers/freestyle-open-mic.jpg';
import pushImg from '@assets/covers/push.jpg';
import insomniaImg from '@assets/covers/insomnia.jpg';
import greatnessOpenMicImg from '@assets/covers/greatness-open-mic.jpg';
import noRestImg from '@assets/covers/no-rest.jpg';
import villainsImg from '@assets/covers/villains.jpg';
import darksideImg from '@assets/covers/darkside.jpg';
import daysGoneImg from '@assets/covers/days-gone.jpg';

import photoCar from '@assets/Image_1_1784064592828.jpeg';
import photoStore from '@assets/IMG_2619_1784064629615.jpg';
import photoCrew from '@assets/IMG_2620_1784064629615.jpg';
import photoWall from '@assets/IMG_2622_1784064629615.jpg';

import { SiSpotify, SiApplemusic, SiInstagram, SiYoutube, SiTiktok, SiX } from 'react-icons/si';

export const SPOTIFY_URL = 'https://open.spotify.com/artist/2DhpGOseQQqPEbYr9mBiwe';
export const YOUTUBE_URL = 'https://www.youtube.com/channel/UCq2MDRG4fWR7olS5nD1Ja6A';
export const EMAIL = 'ksbvndz@gmail.com';

export const ALBUM = {
  title: 'Silence Feels Louder',
  saveUrl: 'https://streameum.bfan.link/silence-feels-louder',
  cover: silenceCover,
  released: 'August 2026',
  label: 'Streameum Entertainment',
};

const PREVIEW_BASE = `${import.meta.env.BASE_URL}media/previews`;

const RAW_TRACKS = [
  { num: 1, preview: '01-intro.mp3', title: 'Intro', artists: 'KsBvndz, Streameum', duration: '2:06' },
  { num: 2, preview: '02-courtney.mp3', title: 'Courtney', artists: 'KsBvndz, Streameum', duration: '2:00' },
  { num: 3, preview: '03-mask-off.mp3', title: 'Mask Off', artists: 'KsBvndz, Streameum', duration: '2:06' },
  { num: 4, preview: '04-blue-green.mp3', title: 'Blue & Green', artists: 'KsBvndz, LUVEMRACKZ, Streameum', duration: '1:49' },
  { num: 5, preview: '05-ynt.mp3', title: 'YNT', artists: 'KsBvndz, Recky, Streameum', duration: '1:44' },
  { num: 6, preview: '06-r4r.mp3', title: 'R4R', artists: 'KsBvndz, Savv4x, Streameum', duration: '2:01' },
  { num: 7, preview: '07-first-button.mp3', title: 'First Button', artists: 'KsBvndz, Streameum', duration: '2:34' },
  { num: 8, preview: '08-letter-2-reemy.mp3', title: 'Letter 2 Reemy', artists: 'KsBvndz, Streameum', duration: '3:21' },
  { num: 9, preview: '09-don-t-wanna-talk.mp3', title: "Don't Wanna Talk", artists: 'KsBvndz, Streameum', duration: '2:01' },
  { num: 10, preview: '10-past-life.mp3', title: 'Past Life', artists: 'KsBvndz, Streameum', duration: '2:15' },
  { num: 11, preview: '11-don-t-want-no-company.mp3', title: "Don't Want No Company", artists: 'KsBvndz, Streameum', duration: '2:17' },
  { num: 12, preview: '12-better-off-dolo.mp3', title: 'Better Off Dolo', artists: 'KsBvndz, Streameum', duration: '2:57' },
  { num: 13, preview: '13-dnd.mp3', title: 'DND', artists: 'KsBvndz, Streameum', duration: '3:10' },
  { num: 14, preview: '14-bvnditnextdoor.mp3', title: 'BvnditNextDoor', artists: 'KsBvndz, Streameum', duration: '3:39' },
  { num: 15, preview: '15-don-t-wanna-say-goodbye.mp3', title: "Don't Wanna Say Goodbye", artists: 'KsBvndz, Streameum', duration: '3:24' },
  { num: 16, preview: '16-what-is-love.mp3', title: 'What Is Love', artists: 'KsBvndz, Streameum', duration: '2:21' },
  { num: 17, preview: '17-lost-cause.mp3', title: 'Lost Cause', artists: 'KsBvndz, Streameum', duration: '2:26' },
  { num: 18, preview: '18-picasso.mp3', title: 'Picasso', artists: 'KsBvndz, Streameum', duration: '2:37' },
  { num: 19, preview: '19-heartfelt.mp3', title: 'Heartfelt', artists: 'KsBvndz, Streameum', duration: '2:14' },
  { num: 20, preview: '20-is-what-it-is.mp3', title: 'Is What It Is', artists: 'KsBvndz, Streameum', duration: '3:16' },
];

export type Track = {
  num: number;
  title: string;
  artists: string;
  /** Guests other than KsBvndz and the label. */
  features: string[];
  duration: string;
  src: string;
};

export const TRACKS: Track[] = RAW_TRACKS.map((t) => ({
  num: t.num,
  title: t.title,
  artists: t.artists,
  features: t.artists
    .split(',')
    .map((a) => a.trim())
    .filter((a) => a !== 'KsBvndz' && a !== 'Streameum'),
  duration: t.duration,
  src: `${PREVIEW_BASE}/${t.preview}`,
}));

const totalSeconds = RAW_TRACKS.reduce((sum, t) => {
  const [m, s] = t.duration.split(':').map(Number);
  return sum + m * 60 + s;
}, 0);
export const ALBUM_MINUTES = Math.round(totalSeconds / 60);

export type ReleaseKind = 'Album' | 'Single' | 'Open mic' | 'Feature';
export type Release = { title: string; date: string; kind: ReleaseKind; image: string; href: string };

export const RELEASES: Release[] = [
  { title: 'Silence Feels Louder', date: '2026-08', kind: 'Album', image: silenceCover, href: ALBUM.saveUrl },
  { title: 'Black Sheep', date: '2025-10-09', kind: 'Single', image: blackSheepImg, href: SPOTIFY_URL },
  { title: 'Fulla Pills', date: '2025-09-05', kind: 'Single', image: fullaPillsImg, href: SPOTIFY_URL },
  { title: 'Close to You', date: '2025-06-26', kind: 'Single', image: closeToYouImg, href: SPOTIFY_URL },
  { title: 'War', date: '2025-05-16', kind: 'Single', image: warImg, href: SPOTIFY_URL },
  { title: 'Freestyle', date: '2025-04-02', kind: 'Open mic', image: freestyleOpenMicImg, href: SPOTIFY_URL },
  { title: 'PUSH', date: '2025-03-06', kind: 'Single', image: pushImg, href: SPOTIFY_URL },
  { title: 'Insomnia', date: '2025-02-22', kind: 'Single', image: insomniaImg, href: SPOTIFY_URL },
  { title: 'Car Dink, Pt. 2', date: '2025-02-11', kind: 'Single', image: carDinkPt2Img, href: SPOTIFY_URL },
  { title: 'Greatness', date: '2024-12-27', kind: 'Open mic', image: greatnessOpenMicImg, href: SPOTIFY_URL },
  { title: 'No Rest', date: '2024-10-29', kind: 'Single', image: noRestImg, href: SPOTIFY_URL },
  { title: 'Villains', date: '2024-10-19', kind: 'Feature', image: villainsImg, href: SPOTIFY_URL },
  { title: 'Car Dink', date: '2024-09-22', kind: 'Open mic', image: carDinkImg, href: SPOTIFY_URL },
  { title: 'Hats', date: '2024-08-23', kind: 'Single', image: hatsImg, href: SPOTIFY_URL },
  { title: 'Darkside', date: '2024-06-15', kind: 'Single', image: darksideImg, href: SPOTIFY_URL },
  { title: 'Days Gone', date: '2024-05-03', kind: 'Album', image: daysGoneImg, href: SPOTIFY_URL },
];

export type Milestone = {
  date: string;
  title: string;
  subtitle: string;
  description: string;
  image: string;
};

export const MILESTONES: Milestone[] = [
  {
    date: 'May 2024',
    title: 'Days Gone',
    subtitle: 'Debut album, 8 tracks',
    description: 'The debut that introduced his sound: raw drill energy meets confessional storytelling.',
    image: daysGoneImg,
  },
  {
    date: 'Oct 2024',
    title: 'Villains',
    subtitle: 'With Savv4x and 100 OTD',
    description: 'The breakout collaboration that put the city on notice.',
    image: villainsImg,
  },
  {
    date: 'Feb 2025',
    title: 'Insomnia',
    subtitle: 'Single',
    description: 'A dark, introspective solo record about the late-night mindset.',
    image: insomniaImg,
  },
  {
    date: 'Apr 2025',
    title: 'Freestyle',
    subtitle: 'Open mic',
    description: 'A raw performance record. Pure lyrical ability, no hooks to hide behind.',
    image: freestyleOpenMicImg,
  },
  {
    date: 'Oct 2025',
    title: 'Black Sheep',
    subtitle: 'Official music video',
    description: 'Dark, melodic drill, and a statement of where he stands now.',
    image: blackSheepImg,
  },
  {
    date: 'Aug 2026',
    title: 'Silence Feels Louder',
    subtitle: 'Album, 20 tracks',
    description: 'A louder, darker chapter in the KsBvndz story.',
    image: silenceCover,
  },
];

export const SOCIALS = [
  { name: 'Spotify', handle: 'KsBvndz', icon: SiSpotify, href: SPOTIFY_URL },
  { name: 'Apple Music', handle: 'KsBvndz', icon: SiApplemusic, href: 'https://music.apple.com/ca/artist/ksbvndz/1745377739' },
  { name: 'YouTube', handle: 'KsBvndz', icon: SiYoutube, href: YOUTUBE_URL },
  { name: 'Instagram', handle: '@ksbvndz', icon: SiInstagram, href: 'https://www.instagram.com/ksbvndz/' },
  { name: 'TikTok', handle: '@ksbvndz', icon: SiTiktok, href: 'https://www.tiktok.com/@ksbvndz' },
  { name: 'X', handle: '@28ville44', icon: SiX, href: 'https://x.com/28ville44' },
];

export const PHOTOS = [
  { src: photoCar, alt: 'KsBvndz in a black hoodie, holding a stack of cash beside a black SUV', w: 1000, h: 1000 },
  { src: photoStore, alt: 'KsBvndz in an Amiri hoodie counting cash in a sneaker store', w: 1121, h: 1333 },
  { src: photoWall, alt: 'KsBvndz in black against a wall painted with oversized dice', w: 1127, h: 1304 },
  { src: photoCrew, alt: 'KsBvndz in a beanie and chain with friends on a suburban street', w: 1142, h: 1345 },
];
