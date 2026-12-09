import type { Link } from './profiles';

export type ArtistLinks = {
  website?: string;
  instagram: string;
  listen?: Link[];
  video?: Link[];
  social?: Link[];
  references?: Link[];
};

// Public destinations from docs/COLLECTIVE.md, section 4.1.
export const artistLinks = {
  quattordici: {
    website: 'https://quattordici.wtf/',
    instagram: 'https://www.instagram.com/quattordicialettere/',
    listen: [
      { label: 'Spotify', href: 'https://open.spotify.com/artist/02OkayTr4DOdWG3VSdK9T0' },
      { label: 'Apple Music', href: 'https://music.apple.com/it/artist/quattordici/1718730296' },
      { label: 'Amazon Music', href: 'https://music.amazon.it/artists/B0CP43KNX3/quattordici' }
    ],
    video: [{ label: 'YouTube — canale', href: 'https://www.youtube.com/@Quattordicialettere' }]
  },
  yuman: {
    website: 'https://yumanmusic.com/it',
    instagram: 'https://www.instagram.com/yumanmusic/',
    listen: [
      { label: 'Spotify', href: 'https://open.spotify.com/artist/6GSNzwDDZ7M6bquJtrsH3g' },
      { label: 'Apple Music', href: 'https://music.apple.com/it/artist/yuman/1442117014' }
    ],
    video: [
      { label: 'YouTube — canale artista', href: 'https://www.youtube.com/channel/UCjA2HwGXGfh7EITvRrg0ZCg' },
      { label: 'Ora e qui — video ufficiale', href: 'https://www.youtube.com/watch?v=2LED1a799mQ' }
    ]
  },
  numa: {
    website: 'https://www.numeriacaso.it/',
    instagram: 'https://www.instagram.com/numa_numeriacaso/',
    listen: [
      { label: 'Spotify', href: 'https://open.spotify.com/artist/4lO4u8xvX5QvoB9Zv2lW6h' },
      { label: 'Amazon Music', href: 'https://music.amazon.it/artists/B084HPZ8N4/n%C3%B9ma' },
      { label: 'Chiacchiere da bar — album su Apple Music', href: 'https://music.apple.com/it/album/chiacchiere-da-bar/1614290301' }
    ],
    video: [{ label: 'YouTube — Nùma Topic', href: 'https://www.youtube.com/channel/UCWJOXPBm4rItdlQjuntK1bg' }],
    social: [{ label: 'Facebook', href: 'https://www.facebook.com/ilikenuma/' }],
    references: [{ label: 'MZK Lab — pagina del progetto', href: 'https://www.mzklab.com/numaeinumeriacaso' }]
  },
  marcoRusso: {
    website: 'https://www.marcorussomusic.it/',
    instagram: 'https://www.instagram.com/marcorus.so/',
    listen: [
      { label: 'Spotify', href: 'https://open.spotify.com/artist/2ICPfqS2vYkQctZJt53t6L' },
      { label: 'Apple Music', href: 'https://music.apple.com/it/artist/marco-russo/1560840459' },
      { label: 'Mosche — album su Apple Music', href: 'https://music.apple.com/it/album/mosche/1785181387' },
      { label: 'Mosche — album su Deezer', href: 'https://www.deezer.com/it/album/683602221' }
    ],
    video: [
      { label: 'Muoviti — live in studio su MZK Lab', href: 'https://www.youtube.com/watch?v=DPeNvtF2wAE' },
      { label: 'YouTube — playlist', href: 'https://www.youtube.com/playlist?list=PLz2eQxRSFzWBxtr9SRfnygHmnPEShkWwP' },
      { label: 'Mosche — videoclip su MZK Lab', href: 'https://www.youtube.com/watch?v=yWbVa2vzEHY' }
    ]
  },
  neel: {
    instagram: 'https://www.instagram.com/neelrome/',
    listen: [
      { label: 'Spotify', href: 'https://open.spotify.com/artist/2IqUsUSES4M30F9VrAJuzx' },
      { label: 'SoundCloud', href: 'https://soundcloud.com/neel' },
      { label: 'Bandcamp', href: 'https://neel.bandcamp.com/' }
    ],
    social: [
      { label: 'Facebook', href: 'https://www.facebook.com/neeldj' },
      { label: 'X / Twitter', href: 'https://www.twitter.com/NeelRome' }
    ],
    references: [
      { label: 'Resident Advisor — profilo', href: 'https://ra.co/dj/neel' },
      { label: 'Discogs — scheda discografica', href: 'https://www.discogs.com/artist/1822027-Neel-2' },
      { label: 'Linktree', href: 'https://linktr.ee/neeldj' },
      { label: 'Octopus — booking', href: 'https://octopus-agents.com/artist/neel/' }
    ]
  }
} satisfies Record<string, ArtistLinks>;
