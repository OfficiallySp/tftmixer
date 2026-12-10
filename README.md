# tftmixer

Layer Teamfight Tactics music stems in the browser: https://tftmixer.officiallysp.net/

Each set is a tab. The tabs, traits, tracks and presets are all configured in [`sets.js`](sets.js);
the page is built from it by [`script.js`](script.js).

## Adding Set 19 (Prismatic Tour) tracks

Since Set 18, TFT runs on Unreal Engine and its game files are encrypted, but CommunityDragon hosts the exported
music stems (`tft/plugins/gamefeatures/set_19/content/audio/metasounds/music/music19_songs/`, Unreal Bink Audio `.binka`).
The mixer uses the act 1 / gold tier group, where all 147 stems are the same length so they stay in sync.

```bash
brew install vgmstream ffmpeg   # vgmstream decodes .binka; ffmpeg 9.0/9.1 can't, but it encodes the AAC
BASE=https://explore.communitydragon.org/tft/19.1.0
curl -sL "$BASE/cdragon/files.exported.txt" \
  | grep '/set_19/content/audio/metasounds/music/music19_songs/' \
  | grep -E '_act1_(prep|battle)_gold_' > act1_gold.txt
mkdir -p raw wav tracks/set19
while read -r p; do f="raw/$(basename "$p")"; [ -s "$f" ] || curl -sfL -o "$f" "$BASE/$p"; done < act1_gold.txt
for f in raw/*.binka; do vgmstream-cli -o "wav/$(basename "${f%.binka}").wav" "$f"; done
L=9865695   # act1 gold length in samples at 48 kHz; pads the few stems that are slightly short
for f in wav/*.wav; do
  n=$(basename "$f" .wav); n=${n#a_music_me_set19_}               # kda_top_act1_prep_gold_a
  trait=${n%%_*}; rest=${n#*_}; layer=${rest%%_act1*}              # kda / top
  case "$n" in *_prep_*) phase=planning;; *) phase=combat;; esac
  ffmpeg -nostdin -loglevel error -y -i "$f" -af "apad=whole_len=$L,atrim=end_sample=$L" \
    -ar 44100 -c:a aac -b:a 128k "tracks/set19/${trait}_${phase}_${layer}.aac"
done
```

That produces files like `tracks/set19/kda_planning_top.aac`, which is `<trait key>_<layer>.aac` with the keys and
layers listed under Set 19 in `sets.js`. `prep` is the planning phase, `battle` is combat, and `top` / `chord` /
`bottom` are the melody, harmony and bass layers. A layer's phase is the phase id it starts with.

Set 19 trait icons are in `icon/set19/`, taken from the same CommunityDragon export.

For a future set whose files aren't all uploaded yet, add `probe: true` to its entry: the mixer then checks which
files exist and only shows those tracks, with a "coming soon" message until the first one is uploaded.

Set 19 opens by default (`TFT_DEFAULT_SET` in `sets.js`). Shared links look like
`?set=19&selectedTracks=s19_kda_planning_top,s19_jazz_combat_chord`. Links made before the tabs existed
(no `set=`) still open Set 10.
