/*
 * Track configuration for every TFT set the mixer supports. Tabs appear in this order.
 *
 * A trait's tracks are the files   <trackDir><key>_<layer>.<ext>
 * and their checkboxes get the id  <idPrefix><key>_<layer>
 * Checkbox ids go into shared links, so don't rename existing ones.
 *
 * A layer belongs to the phase whose id it starts with ("early_drums" -> early).
 * The phases drive the "Random Select <phase> Tracks" buttons.
 *
 * With `probe: true` the mixer checks which files exist on the server and only
 * shows those tracks, so uploading a file is enough to make it appear.
 */
window.TFT_DEFAULT_SET = '19';

window.TFT_SETS = [
    {
        id: '19',
        tabLabel: 'Set 19 · Prismatic Tour',
        badge: 'New',
        trackDir: 'tracks/set19/',
        ext: 'aac',
        idPrefix: 's19_',
        shareText: 'Check out my TFT Prismatic Tour music mix!',
        hashtags: 'TFT,PrismaticTour',
        // Set 19 music changes between the planning and combat phases instead of early/late game.
        phases: [
            { id: 'planning', label: 'Planning' },
            { id: 'combat', label: 'Combat' },
        ],
        // Stems come from the game's act 1 / gold tier group (a_music_me_set19_<key>_<layer>_act1_<prep|battle>_gold_a),
        // where every stem is the same length (205.5s) so they line up. prep -> planning, battle -> combat.
        // top / chord / bottom are the melody, harmony and bass layers.
        layers: ['planning_top', 'planning_chord', 'planning_bottom', 'combat_top', 'combat_chord', 'combat_bottom'],
        // Keys are the trait names used in the game files, which don't always match the in-game trait name.
        // Icons are the game's Set 19 trait icons (white on transparent, 32x32).
        traits: [
            { key: 'kda', name: 'K/DA', icon: 'icon/set19/kda.png' },
            { key: 'heartsteel', name: 'Heartsteel', icon: 'icon/set19/heartsteel.png' },
            { key: 'pentakill', name: 'Pentakill', icon: 'icon/set19/pentakill.png' },
            { key: 'truedamage', name: 'True Damage', icon: 'icon/set19/truedamage.png' },
            { key: 'ionicspark', name: 'Ionic Spark', icon: 'icon/set19/ionicspark.png' },
            { key: 'hyperpop', name: 'Hyperpop', icon: 'icon/set19/hyperpop.png' },
            { key: 'illbeats', name: 'ILLBEATS', icon: 'icon/set19/illbeats.png', layers: ['planning_top', 'planning_chord', 'planning_bottom', 'combat_top', 'combat_chord', 'combat_bottom', 'combat_slider'] },
            { key: 'jazz', name: 'Jazz', icon: 'icon/set19/jazz.png' },
            { key: 'edm', name: 'EDM', icon: 'icon/set19/edm.png' },
            { key: 'disco', name: 'Disco', icon: 'icon/set19/disco.png' },
            { key: '8bit', name: '8-Bit', icon: 'icon/set19/8bit.png' }, // Miss Fortune's solo trait,
            { key: 'emo', name: 'Emo', icon: 'icon/set19/emo.png', layers: ['planning_chord', 'combat_chord'] }, // Amumu's solo trait,
            { key: 'alistar', name: 'Country', icon: 'icon/set19/country.png', layers: ['planning_chord', 'combat_chord'] }, // Alistar's solo trait
            { key: 'classical', name: 'Classical', icon: 'icon/set19/classical.png' }, // internally "Virtuoso",
            { key: 'rnb', name: 'R&B', icon: 'icon/set19/rnb.png' },
            { key: 'tango', name: 'Tango', icon: 'icon/set19/tango.png' }, // Twisted Fate's solo trait,
            { key: 'goth', name: 'Goth', icon: 'icon/set19/goth.png' }, // Zeri's solo trait,
            { key: 'guofeng', name: 'Gu Feng', icon: 'icon/set19/gufeng.png' }, // internally "Heavenscale"
            { key: 'mariachi', name: 'Mariachi', icon: 'icon/set19/mariachi.png' },
            { key: 'rock', name: 'Rock', icon: 'icon/set19/rock.png' },
            { key: 'garen', name: 'Synthwave', icon: 'icon/set19/synthwave.png', layers: ['planning_melody', 'combat_melody'] }, // Garen's solo trait
            {
                // Beach Pop (internally "OceanSong"): its placeable instruments each add a combat layer.
                key: 'oceansong', name: 'Beach Pop', icon: 'icon/set19/beachpop.png',
                layers: ['planning_top', 'planning_chord', 'planning_bottom', 'combat_top', 'combat_chord', 'combat_bottom',
                    'combat_bongos', 'combat_maracas', 'combat_panflute', 'combat_rainstick', 'combat_steeldrum', 'combat_ukelele'],
            },
            {
                // Sona's Producer trait: her own layers plus a bassline for each band she can borrow.
                key: 'djsona', name: 'Producer (Sona)', icon: 'icon/set19/producer.png',
                layers: ['planning_top', 'planning_chord', 'planning_bottom', 'combat_top', 'combat_chord', 'combat_bottom',
                    'planning_kda_bottom', 'planning_heartsteel_bottom', 'planning_pentakill_bottom', 'planning_truedamage_bottom', 'planning_ionicspark_bottom',
                    'combat_kda_bottom', 'combat_heartsteel_bottom', 'combat_pentakill_bottom', 'combat_truedamage_bottom', 'combat_ionicspark_bottom'],
            },
            { key: 'baron', name: 'One Monster Band', icon: 'icon/set19/onemonsterband.png', layers: ['planning_bottom', 'combat_bottom'] }, // Baron Nashor
        ],
        extras: {
            name: 'Other Tracks',
            tracks: [
                { file: 'base_planning_bottom', label: 'No Traits Planning', phase: 'planning' },
                { file: 'base_combat_bottom', label: 'No Traits Combat', phase: 'combat' },
            ],
        },
        presets: [],
    },
    {
        id: '10',
        tabLabel: 'Set 10 · Remix Rumble',
        trackDir: 'tracks/',
        ext: 'aac',
        idPrefix: '',
        shareText: 'Check out my TFT Remix Rumble music mix!',
        hashtags: 'TFT,TFTRemixRumble',
        phases: [
            { id: 'early', label: 'Early' },
            { id: 'late', label: 'Late' },
        ],
        traits: [
            { key: 'kda', name: 'KDA', icon: 'icon/kda.png', layers: ['early_drums', 'early_main', 'early_secondary', 'late_drums', 'late_main', 'late_secondary'] },
            { key: 'punk', name: 'Punk', icon: 'icon/punk.png', layers: ['early_drums', 'early_main', 'late_drums', 'late_main'] },
            { key: 'maestro', name: 'Maestro', icon: 'icon/maestro.png', layers: ['early', 'late'] },
            { key: '8bit', name: '8 Bit', icon: 'icon/8bit.png', layers: ['early_drums', 'early_main', 'late_drums', 'late_main'] },
            { key: 'country', name: 'Country', icon: 'icon/country.png', layers: ['early_drums', 'early_main', 'late_drums', 'late_main'] },
            { key: 'disco', name: 'Disco', icon: 'icon/disco.png', layers: ['early_drums', 'early_main', 'late_drums', 'late_main'] },
            { key: 'edm', name: 'EDM', icon: 'icon/edm.png', layers: ['early_drums', 'early_main', 'late_drums', 'late_main'] },
            { key: 'emo', name: 'Emo', icon: 'icon/emo.png', layers: ['early_drums', 'early_main', 'late_drums', 'late_main'] },
            { key: 'heartsteel', name: 'Heartsteel', icon: 'icon/heartsteel.png', layers: ['early_drums', 'early_main', 'early_secondary', 'late_drums', 'late_main', 'late_secondary'] },
            { key: 'hyperpop', name: 'Hyperpop', icon: 'icon/hyperpop.png', layers: ['early', 'late', 'late_drums'] },
            { key: 'illbeats', name: 'ILLBEATS', icon: 'icon/illbeats.png', layers: ['early', 'late'] },
            { key: 'jazz', name: 'Jazz', icon: 'icon/jazz.png', layers: ['early_main', 'late_main'] },
            { key: 'mixmaster', name: 'MixMaster', icon: 'icon/mixmaster.png', layers: ['early', 'late'] },
            { key: 'pentakill', name: 'Pentakill', icon: 'icon/pentakill.png', layers: ['early_drums', 'early_main', 'early_secondary', 'late_drums', 'late_main', 'late_secondary'] },
            { key: 'truedamage', name: 'True Damage', icon: 'icon/truedmg.png', layers: ['early_drums', 'early_main', 'early_secondary', 'late_drums', 'late_main', 'late_secondary'] },
        ],
        extras: {
            name: 'Other Tracks',
            tracks: [
                { file: 'starting_carousel', label: 'Starting Carousel' },
                { file: 'piano_early', label: 'No Traits Early', phase: 'early' },
                { file: 'piano_late', label: 'No Traits Late', phase: 'late' },
                { file: 'death1', label: 'Death 1' },
                { file: 'death2', label: 'Death 2' },
                { file: 'death3', label: 'Death 3' },
                { file: 'death4', label: 'Death 4' },
                { file: 'death5', label: 'Death 5' },
                { file: 'death6', label: 'Death 6' },
            ],
        },
        presetsTitle: 'Reddit Community Presets',
        presets: [
            { name: 'Developer Preset', tracks: ['kda_late_secondary', 'punk_late_main', 'edm_late_drums', 'pentakill_late_main', 'pentakill_late_secondary'] },
            { name: 'u/Drwyz', tracks: ['edm_late_main', 'hyperpop_late_drums', 'illbeats_late', 'truedamage_late_secondary'] },
            { name: 'u/rishkebab', tracks: ['kda_late_main', 'kda_late_secondary', 'punk_late_main', 'maestro_late', '8bit_late_main', 'country_late_main', 'disco_late_main', 'edm_late_drums', 'edm_late_main', 'emo_late_main', 'heartsteel_late_main', 'hyperpop_late', 'illbeats_late', 'jazz_late_main', 'pentakill_late_main', 'pentakill_late_secondary', 'truedamage_late_main', 'truedamage_late_secondary'] },
            { name: 'u/sevenaya', tracks: ['maestro_late', 'country_late_main', 'edm_late_drums', 'edm_late_main'] },
            { name: 'u/ReasonableZone2978', tracks: ['maestro_early', 'mixmaster_early'] },
            { name: 'u/bahaahamza_', tracks: ['disco_late_drums', 'heartsteel_late_secondary', 'hyperpop_late_drums', 'jazz_late_main'] },
            { name: 'u/Alunze', tracks: ['punk_early_drums', 'pentakill_early_main', 'pentakill_early_secondary'] },
            { name: 'u/Visible_Tangelo_2731', tracks: ['kda_late_secondary', 'edm_late_main', 'hyperpop_late_drums', 'illbeats_late'] },
            { name: 'u/weissclimbers', tracks: ['punk_late_main', 'maestro_late', 'emo_late_drums', 'emo_late_main'] },
            { name: 'u/deleted', tracks: ['kda_late_main', 'hyperpop_late', 'hyperpop_late_drums'] },
            { name: 'u/liquidrekto 1', tracks: ['punk_late_main', 'country_late_main', 'emo_late_main', 'pentakill_late_drums'] },
            { name: 'u/liquidrekto 2', tracks: ['punk_early_main', 'maestro_early', 'country_early_drums', 'disco_early_drums', 'pentakill_early_drums'] },
            { name: 'u/liquidrekto 3', tracks: ['maestro_late', 'country_late_main', 'emo_late_drums', 'piano_late'] },
            { name: 'u/liquidrekto 4', tracks: ['disco_early_drums', 'disco_early_main', 'edm_early_main', 'jazz_early_main', 'mixmaster_early'] },
            { name: 'u/liquidrekto 5', tracks: ['8bit_early_drums', '8bit_early_main', 'edm_early_main', 'hyperpop_early', 'truedamage_early_drums'] },
            { name: 'u/liquidrekto 6', tracks: ['kda_late_drums', 'kda_late_secondary', 'kda_late_main', 'emo_late_main', 'heartsteel_late_drums', 'hyperpop_late'] },
        ],
    },
];
