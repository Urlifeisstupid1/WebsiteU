// The filters on /projects/, in order after "All". A project shows under every filter that shares a
// tag with it (the `tags` in its index.md), so a new project lands in the right ones by its tags.
export const PROJECT_FILTERS: { id: string; label: string; dot: string; tags: string[] }[] = [
  { id: 'homebrew', label: 'Homebrew', dot: '#ee4a4f', tags: ['homebrew', 'wii-u', '3ds', 'switch'] },
  { id: 'servers', label: 'Self-hosting & Servers', dot: '#1c6fd0', tags: ['self-hosting', 'server', 'docker', 'linux-server', 'matrix'] },
  { id: 'minecraft', label: 'Minecraft', dot: '#1f9457', tags: ['minecraft'] },
  { id: 'hardware', label: 'Hardware & Repairs', dot: '#f29a12', tags: ['hardware', 'repair', 'modding'] },
  { id: 'web', label: 'Web & Software', dot: '#6a3fd6', tags: ['web', 'website', 'software'] },
];
