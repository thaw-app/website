'use client';

import { Folder } from 'lucide-react';
import { useId, useState } from 'react';
import { BarItemView } from '@/components/desktop/bar-item';
import { MenuBar } from '@/components/desktop/menu-bar';
import {
  initialMenuBar,
  type MenuBarAction,
  type MenuBarModel,
} from '@/components/desktop/menu-bar-model';
import { Segments } from './bar-pieces';
import './groups-scene.css';
import { whole } from './moments';
import { Scene, type SceneFeature } from './scene';

type Place = 'visible' | 'hidden' | 'folder';

// One group of three of the demo's items, the two hidden items that are not in it, and what
// stays in the menu bar whatever the group does.
const group = ['dockdoor', 'ollama', 'omniwm'];
const loose = ['github', 'claude'];
const kept = ['wifi', 'thaw', 'control-center', 'clock'];

function Member({ id, arrives = false }: { id: string; arrives?: boolean }) {
  return (
    <span data-id={id} className={`bar-item ${arrives ? 'home-groups-arrives' : ''}`}>
      <BarItemView id={id} />
    </span>
  );
}

/**
 * A group moving between sections as one, and shown as a folder. The Thaw Bar here is drawn by
 * the scene and not by ThawBar, which has no folder: as in Thaw 3.1, a folder kept in Hidden is
 * listed in the Thaw Bar, and a click opens its items underneath while the Thaw Bar stays open
 * (GroupFolders+ThawBar.swift).
 */
export function GroupsScene({ feature }: { feature: SceneFeature }) {
  const [place, setPlace] = useState<Place>('visible');
  const [shown, setShown] = useState(true);
  const [open, setOpen] = useState(true);
  const opened = useId();

  const model: MenuBarModel = {
    ...initialMenuBar,
    sections: {
      visible: [...(place === 'visible' ? group : []), ...kept],
      hidden: [],
      alwaysHidden: [],
    },
    hiddenShown: shown,
    thawBar: true,
  };
  const act = ({ type }: MenuBarAction) => {
    if (type === 'toggle-hidden') setShown(!shown);
  };
  const choose = (next: Place) => {
    setPlace(next);
    setShown(true);
    setOpen(true);
  };
  const folderOpen = shown && place === 'folder' && open;
  const row =
    'menu-glass absolute transition-[opacity,transform] duration-300 ease-out motion-reduce:transition-none';

  return (
    <Scene feature={feature} kind="small">
      <div className="home-scene-bar home-groups-stage" data-notch="false" data-shown={shown}>
        <MenuBar
          model={model}
          dispatch={act}
          appearance={whole}
          showIcon
          hideMenus={false}
          settingsOpen={false}
          onMenu={() => act({ type: 'toggle-hidden' })}
        />
        <div
          aria-hidden={!shown}
          inert={!shown}
          className={`home-groups-bar ${row} ${
            shown ? 'scale-100 opacity-100' : 'pointer-events-none scale-95 opacity-0'
          }`}
        >
          {loose.map((id) => (
            <Member key={id} id={id} />
          ))}
          {place === 'hidden' && group.map((id) => <Member key={id} id={id} arrives />)}
          {place === 'folder' && (
            <button
              type="button"
              aria-expanded={open}
              aria-controls={opened}
              aria-label={`A folder of ${group.length} items`}
              onClick={() => setOpen(!open)}
              className="bar-item home-groups-folder home-groups-arrives"
            >
              <Folder aria-hidden className="size-4" strokeWidth={2.25} />
            </button>
          )}
        </div>
        <div
          id={opened}
          aria-hidden={!folderOpen}
          className={`home-groups-open ${row} ${
            folderOpen ? 'scale-100 opacity-100' : 'pointer-events-none scale-95 opacity-0'
          }`}
        >
          {group.map((id) => (
            <Member key={id} id={id} />
          ))}
        </div>
      </div>
      <Segments
        name="Where the group is"
        options={[
          { label: 'Visible', on: place === 'visible', choose: () => choose('visible') },
          { label: 'Hidden', on: place === 'hidden', choose: () => choose('hidden') },
          { label: 'As a folder', on: place === 'folder', choose: () => choose('folder') },
        ]}
      />
    </Scene>
  );
}
