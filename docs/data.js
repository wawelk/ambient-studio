/* Auto-generated from backend/curriculum_data.py and backend/plugin_scanner.py */
window.AMBIENT_DATA = {
  "PLUGIN_CATEGORIES": [
    "Synth",
    "Sampler/Granular",
    "Reverb",
    "Delay",
    "Modulation/FX",
    "Utility/Dynamics",
    "Uncategorized"
  ],
  "TRACK_STAGES": [
    "sketch",
    "layering",
    "arrangement",
    "mix",
    "finished"
  ],
  "BITWIG_NATIVE_DEVICES": [
    {
      "name": "Bitwig Polymer",
      "category": "Synth",
      "favorite": 1,
      "notes": "Hybrid modular synth; swap Wavetable/Swarm oscillators and Sallen-Key filter for lush ambient pads."
    },
    {
      "name": "Bitwig Phase-4",
      "category": "Synth",
      "favorite": 1,
      "notes": "4-operator phase modulation synth; ideal for glassy, evolving harmonic drones."
    },
    {
      "name": "Bitwig Poly Grid",
      "category": "Synth",
      "favorite": 1,
      "notes": "Modular synthesis environment for custom generative patches and self-evolving pads."
    },
    {
      "name": "Bitwig Polysynth",
      "category": "Synth",
      "favorite": 0,
      "notes": "Classic warm analog-style polyphonic synthesizer."
    },
    {
      "name": "Bitwig FM-4",
      "category": "Synth",
      "favorite": 0,
      "notes": "Compact FM synth great for crystalline bells and subtle harmonic plucks."
    },
    {
      "name": "Bitwig Organ",
      "category": "Synth",
      "favorite": 0,
      "notes": "Drawbar organ that turns into massive Cathedral drones through long reverb."
    },
    {
      "name": "Bitwig Sampler (Textures Mode)",
      "category": "Sampler/Granular",
      "favorite": 1,
      "notes": "Granular-style Textures playback mode with freeze, grain size, and motion modulation."
    },
    {
      "name": "Bitwig Sampler (Cycles Mode)",
      "category": "Sampler/Granular",
      "favorite": 1,
      "notes": "Wavetable-like single-cycle playback from any audio snippet."
    },
    {
      "name": "Bitwig FX Grid",
      "category": "Sampler/Granular",
      "favorite": 0,
      "notes": "Build custom spectral, delay, and granular-inspired audio processors."
    },
    {
      "name": "Bitwig Convolution",
      "category": "Reverb",
      "favorite": 1,
      "notes": "Load impulse responses\u2014or drop any synth chord as an IR\u2014for surreal ambient spaces."
    },
    {
      "name": "Bitwig Reverb",
      "category": "Reverb",
      "favorite": 0,
      "notes": "Clean algorithmic reverb with built-in tank FX chain for pitch/shimmer tails."
    },
    {
      "name": "Bitwig Delay+",
      "category": "Delay",
      "favorite": 1,
      "notes": "Blur, Space, and Diffusion modes turn simple delays into lush atmospheric clouds."
    },
    {
      "name": "Bitwig Delay-2",
      "category": "Delay",
      "favorite": 0,
      "notes": "Dual stereo delay with feedback FX slot for dark tape-style echoes."
    },
    {
      "name": "Bitwig Delay-4",
      "category": "Delay",
      "favorite": 0,
      "notes": "4-tap rhythmic or smeared polyrhythmic delay network."
    },
    {
      "name": "Bitwig Delay-1",
      "category": "Delay",
      "favorite": 0,
      "notes": "Simple feedback delay with insert slot."
    },
    {
      "name": "Bitwig Modulators (LFO / Random / Segments)",
      "category": "Modulation/FX",
      "favorite": 1,
      "notes": "Attach slow unipolar/bipolar Random and LFO modulators to any VST or Bitwig parameter."
    },
    {
      "name": "Bitwig Chorus+",
      "category": "Modulation/FX",
      "favorite": 0,
      "notes": "Multi-voice ensemble chorus for instant vintage width."
    },
    {
      "name": "Bitwig Filter+",
      "category": "Modulation/FX",
      "favorite": 1,
      "notes": "Waveshaper + multi-mode filter great for slow movement and warmth."
    },
    {
      "name": "Bitwig Flanger+",
      "category": "Modulation/FX",
      "favorite": 0,
      "notes": "Subtle Barberpole or slow-sweep flanging for liquid motion."
    },
    {
      "name": "Bitwig Phaser+",
      "category": "Modulation/FX",
      "favorite": 0,
      "notes": "Slow phasing across upper harmonics of pads."
    },
    {
      "name": "Bitwig Freq Shifter",
      "category": "Modulation/FX",
      "favorite": 0,
      "notes": "Subtle 0.1\u20132 Hz frequency shifting for organic stereo beating."
    },
    {
      "name": "Bitwig EQ+",
      "category": "Utility/Dynamics",
      "favorite": 1,
      "notes": "Clean surgical and musical EQ with spectrum analyzer."
    },
    {
      "name": "Bitwig Mid-Side Split",
      "category": "Utility/Dynamics",
      "favorite": 1,
      "notes": "Process center and sides independently to build deep 3D ambient staging."
    },
    {
      "name": "Bitwig Saturator",
      "category": "Utility/Dynamics",
      "favorite": 0,
      "notes": "Gentle harmonic warmth and glue on buses or resonant pads."
    },
    {
      "name": "Bitwig Dynamics",
      "category": "Utility/Dynamics",
      "favorite": 0,
      "notes": "Gentle bus control or downward expansion to tame reverb tails."
    },
    {
      "name": "Bitwig Tool",
      "category": "Utility/Dynamics",
      "favorite": 0,
      "notes": "Gain staging, stereo width automation, and mono-bass checks."
    }
  ],
  "CURRICULUM_LESSONS": [
    {
      "day_number": 1,
      "week_number": 1,
      "phase_name": "Week 1 \u00b7 Foundations & Sound Design",
      "title": "The Single-Note Living Drone",
      "summary": "Build an entire evolving atmosphere from a single sustained root note so you hear how timbre, filtering, and slow modulation create emotion before adding chords.",
      "duration_minutes": 25,
      "plugin_slots": [
        "Synth",
        "Reverb",
        "Modulation/FX"
      ],
      "steps": [
        "Create a new Bitwig project at 65\u201372 BPM and draw a single 16-bar sustained MIDI note (e.g., D2 or F2).",
        "Load your assigned Synth and dial in a slow attack (1.5\u20134s) and long release (4\u20138s).",
        "Attach at least two Bitwig modulators (a slow Random in Smooth mode + a 0.05 Hz LFO) to filter cutoff, wavetable/oscillator index, or detune.",
        "Insert your assigned Reverb at 40\u201365% mix with a decay over 6 seconds to turn the note into an architectural space.",
        "Record 60 seconds of live filter/macro tweaks to the Arranger Timeline and bounce or save as a new Sketch."
      ],
      "bitwig_tips": "In Bitwig, click the device modulator '+' slot on ANY third-party VST3/CLAP plugin to modulate its parameters with Bitwig's Random, LFO, or Segments modulators\u2014even if the plugin itself has limited modulation."
    },
    {
      "day_number": 2,
      "week_number": 1,
      "phase_name": "Week 1 \u00b7 Foundations & Sound Design",
      "title": "Warm Open-Voiced Ambient Pads",
      "summary": "Move beyond basic triads using open fifths, sus2, and add9 voicings that leave air and emotional ambiguity in the midrange.",
      "duration_minutes": 30,
      "plugin_slots": [
        "Synth",
        "Reverb",
        "Utility/Dynamics"
      ],
      "steps": [
        "Pick a contemplative key (e.g., A minor, D Dorian, or Eb Lydian) and write a 2-chord progression spanning 8\u201316 bars.",
        "Spread the voicing across 2\u20133 octaves: keep the bass note low and clean, and place the 5th and 9th higher up.",
        "Shape the pad with your assigned Synth so the high end rolls off gently around 4\u20136 kHz.",
        "Use your Utility/EQ device to gently dip 250\u2013400 Hz by 2\u20133 dB so the long reverb tail stays clear instead of muddy.",
        "Duplicate the track, transpose the MIDI up one octave, lower its volume by 12 dB, and drench it in Reverb for a subtle upper halo."
      ],
      "bitwig_tips": "Enable Bitwig's Note Inspector micro-pitch or Expression Spread on a Polyphonic synth to introduce subtle organic tuning drift between voices."
    },
    {
      "day_number": 3,
      "week_number": 1,
      "phase_name": "Week 1 \u00b7 Foundations & Sound Design",
      "title": "Slow Modulation & Breath",
      "summary": "Replace static synth patches with breathing, non-repeating movement using asynchronous modulation rates.",
      "duration_minutes": 25,
      "plugin_slots": [
        "Synth",
        "Modulation/FX",
        "Delay"
      ],
      "steps": [
        "Load a simple pad or drone patch using your assigned Synth.",
        "Add three Bitwig modulators running at un-synced, prime-ratio speeds (e.g., 0.03 Hz, 0.07 Hz, and 0.13 Hz) so the cycle rarely repeats.",
        "Map them subtly (5\u201315% depth) to filter resonance, stereo pan, and your Delay feedback or mix.",
        "Map a single Bitwig Macro modulator ('Intensity') to control all three modulation depths simultaneously.",
        "Automate the 'Intensity' Macro gently rising and falling over 32 bars on the Arranger Timeline."
      ],
      "bitwig_tips": "Use Bitwig's 'Classic LFO' set to Free (Hz) rather than Beat-synced\u2014ambient music breathes more naturally when modulation drifts off the grid."
    },
    {
      "day_number": 4,
      "week_number": 1,
      "phase_name": "Week 1 \u00b7 Foundations & Sound Design",
      "title": "Grounding Sub-Bass & Low-End Beds",
      "summary": "Anchor floating upper textures with a warm, controlled low end that gives your track weight without overpowering the mix.",
      "duration_minutes": 25,
      "plugin_slots": [
        "Synth",
        "Utility/Dynamics",
        "Modulation/FX"
      ],
      "steps": [
        "Start with an existing pad sketch (or write a quick 8-bar pad) and add a dedicated Bass Bed track.",
        "Design a pure, warm sub/low-bass patch (sine + soft triangle or heavily low-passed saw) using your assigned Synth.",
        "Follow only the root notes of your harmony with long, legato transitions and a 1\u20132s glide/portamento.",
        "Insert Bitwig Tool or your Utility plugin to keep frequencies below 120 Hz mono and gently roll off below 30 Hz.",
        "Add subtle slow saturation or filter drift so the bass feels alive even on laptop speakers or headphones."
      ],
      "bitwig_tips": "Keep your sub-bass completely dry (0% reverb) or high-pass your reverb return at 200 Hz so low frequencies never blur into mud."
    },
    {
      "day_number": 5,
      "week_number": 1,
      "phase_name": "Week 1 \u00b7 Foundations & Sound Design",
      "title": "Organic Noise & Atmospheric Floors",
      "summary": "Create a subtle, tactile noise floor\u2014tape hiss, vinyl air, rain-like filtered noise, or room tone\u2014that glues electronic synths into a real place.",
      "duration_minutes": 25,
      "plugin_slots": [
        "Sampler/Granular",
        "Modulation/FX",
        "Reverb"
      ],
      "steps": [
        "Load a field recording, ambient sample, or Bitwig's Noise generator into your assigned Sampler/Granular device.",
        "Band-pass filter the texture so it occupies a gentle pocket (e.g., airy 2\u20138 kHz or warm 300 Hz\u20131.5 kHz).",
        "Modulate the filter cutoff and stereo panning very slowly with a Bitwig Random modulator.",
        "Tuck the noise floor low in the mix\u2014raise it until you notice it, then pull it back 3\u20134 dB so you only miss it when muted.",
        "Run it subtly into the same Reverb send as your main pad so both live in the same physical room."
      ],
      "bitwig_tips": "Drag any audio file into Bitwig Sampler and switch playback to 'Textures' mode, turn Speed down to 5\u201315%, and modulate Grain Size for instant endless atmosphere."
    },
    {
      "day_number": 6,
      "week_number": 1,
      "phase_name": "Week 1 \u00b7 Foundations & Sound Design",
      "title": "Reverb as a Primary Instrument",
      "summary": "Treat reverb not as a finishing touch, but as the main sound source\u2014feeding sparse impulses into massive spaces.",
      "duration_minutes": 30,
      "plugin_slots": [
        "Synth",
        "Reverb",
        "Delay"
      ],
      "steps": [
        "Create a very short, soft pluck or felt-like mallet sound with your assigned Synth (short decay, low brightness).",
        "Place your assigned Delay before your assigned Reverb, setting Reverb to 85\u2013100% wet with a long decay.",
        "Play only 3\u20135 sparse notes across 8 bars, letting the reverb blossom into chords on its own.",
        "Use Bitwig's FX Chain (or Reverb Tank FX slot) to insert a subtle pitch shifter (+12 st or -12 st at 10\u201320% mix) or gentle chorus inside the tail.",
        "Bounce 16 bars of the wet reverb tail to a new audio track and reverse one phrase for a swelling transition."
      ],
      "bitwig_tips": "In Bitwig Reverb, the 'Tank FX' nested chain lets you drop ANY third-party VST inside the reverb's feedback loop for bespoke shimmer or dark degraded tails."
    },
    {
      "day_number": 7,
      "week_number": 1,
      "phase_name": "Week 1 \u00b7 Foundations & Sound Design",
      "title": "Week 1 Synthesis: Sparse Melodic Motifs",
      "summary": "Combine your Week 1 skills by adding a delicate, memorable 3-to-5 note motif over a warm bed\u2014leaving plenty of breathing room.",
      "duration_minutes": 35,
      "plugin_slots": [
        "Synth",
        "Delay",
        "Reverb"
      ],
      "steps": [
        "Open your favorite Week 1 sketch (or build a quick pad + sub bed in 5 minutes).",
        "Create a bell, pluck, or soft lead patch using your assigned Synth with velocity mapped to filter brightness.",
        "Improvise or program a sparse 3\u20135 note motif that leaves 2\u20134 bars of silence between statements.",
        "Use Bitwig's Note Chance or Velocity Spread operators so every repetition varies slightly in dynamics.",
        "Save this project and link it to a Track in your Pipeline under 'Sketch' or advance it to 'Layering'."
      ],
      "bitwig_tips": "Bitwig's Note Operators (Chance, Recurrence, Repeat) right inside the Piano Roll turn a 4-bar MIDI clip into an ever-evolving generative melody."
    },
    {
      "day_number": 8,
      "week_number": 2,
      "phase_name": "Week 2 \u00b7 Layering, Granular & Space",
      "title": "Resampling & Extreme Time-Stretching",
      "summary": "Transform a 2-second synth chord into a haunting, cinematic 32-bar soundscape through Bitwig's audio stretching and resampling.",
      "duration_minutes": 30,
      "plugin_slots": [
        "Synth",
        "Sampler/Granular",
        "Reverb"
      ],
      "steps": [
        "Record or bounce a single rich chord (with a touch of reverb) from your assigned Synth into an audio clip.",
        "Set the audio clip's stretch mode in Bitwig's Inspector to 'Stretch HD' or 'Stretch', and stretch the clip 4x\u20138x longer.",
        "Pitch the stretched clip down -12 semitones on one track, and duplicate it pitched +12 semitones (quiet & high-passed) on another.",
        "Carve out a smooth fade-in and fade-out on both clips and feed them into your assigned Reverb.",
        "Listen for accidental harmonic overtones\u2014loop and resample the most evocative 8-bar section."
      ],
      "bitwig_tips": "Right-click any MIDI or audio clip in Bitwig and choose 'Bounce in Place' to commit happy accidents to audio and unlock audio-only stretch/reverse workflows."
    },
    {
      "day_number": 9,
      "week_number": 2,
      "phase_name": "Week 2 \u00b7 Layering, Granular & Space",
      "title": "Granular Clouds & Frozen Moments",
      "summary": "Turn everyday sounds or synth phrases into shimmering, suspended clouds using granular processing.",
      "duration_minutes": 30,
      "plugin_slots": [
        "Sampler/Granular",
        "Reverb",
        "Modulation/FX"
      ],
      "steps": [
        "Feed an audio stem from an existing sketch (or a short piano/pluck phrase) into your assigned Sampler/Granular plugin.",
        "Adjust grain size (80\u2013250ms for smooth clouds; 15\u201350ms for crystalline shimmer) and gently modulate scan position.",
        "Add a slow Bitwig LFO to sweep playback position across the cleanest harmonic region of the sample.",
        "High-pass the granular layer at 300\u2013500 Hz so it floats cleanly above your main pad without clashing.",
        "Automate the granular layer's volume so it drifts in during open spaces and recedes when melodies enter."
      ],
      "bitwig_tips": "In Bitwig Sampler (Textures mode), enable 'Freeze' and modulate the Playhead position with a slow Random modulator to hover effortlessly inside a single chord."
    },
    {
      "day_number": 10,
      "week_number": 2,
      "phase_name": "Week 2 \u00b7 Layering, Granular & Space",
      "title": "Delay Networks & Polyrhythmic Trails",
      "summary": "Create hypnotic, cascading motion without drums by feeding sparse notes into unsynced or dotted-time delay networks.",
      "duration_minutes": 30,
      "plugin_slots": [
        "Synth",
        "Delay",
        "Modulation/FX"
      ],
      "steps": [
        "Load a gentle, percussive or muted synth sound on your assigned Synth.",
        "Set up two delays in series or parallel (or use a multi-tap delay) with contrasting times (e.g., 375ms left / 520ms right, or dotted 1/4 + 1/2).",
        "Add subtle pitch wobble or filtering inside the delay feedback path so each echo grows darker and more distant.",
        "Play a slow arpeggio or 2-note interval and ride the feedback knob just below self-oscillation.",
        "Record the live feedback swells onto a dedicated Resample audio track."
      ],
      "bitwig_tips": "Bitwig's Delay+ 'Blur' and 'Space' modes smear delay taps into a hybrid reverb-delay\u2014try automating the Time knob slowly with a Macro for tape-drift artifacts."
    },
    {
      "day_number": 11,
      "week_number": 2,
      "phase_name": "Week 2 \u00b7 Layering, Granular & Space",
      "title": "3D Depth Staging: Front, Mid & Horizon",
      "summary": "Place sounds deliberately in three spatial zones (close/dry, mid/modulated, far/wet) so your mix feels vast instead of flat.",
      "duration_minutes": 30,
      "plugin_slots": [
        "Reverb",
        "Utility/Dynamics",
        "Modulation/FX"
      ],
      "steps": [
        "Open a track with at least 3 layers (e.g., Bass/Drone, Main Pad, Melodic Motif or Texture).",
        "Assign each layer a depth zone: Close (bright, mostly dry, centered), Mid (warm, subtle chorus/delay, medium width), Horizon (darker highs, 70%+ reverb, wide).",
        "Use Bitwig Mid-Side Split or your Utility plugin to gently widen the Horizon layer while keeping the Close/Bass elements anchored in the center.",
        "Check your mix in Mono (Bitwig Tool -> Width 0% on Master) to confirm no key layer disappears from phase cancellation.",
        "Note in your reflection which spatial adjustment made the biggest difference in clarity."
      ],
      "bitwig_tips": "High frequencies dissipate over distance in real air\u2014rolling off above 5 kHz on your 'Horizon' layer makes it immediately sound further away."
    },
    {
      "day_number": 12,
      "week_number": 2,
      "phase_name": "Week 2 \u00b7 Layering, Granular & Space",
      "title": "Frequency Carving for Lush Stacks",
      "summary": "Layer 3 complementary pads/textures without muddiness by giving every layer its own dedicated frequency lane.",
      "duration_minutes": 30,
      "plugin_slots": [
        "Synth",
        "Sampler/Granular",
        "Utility/Dynamics"
      ],
      "steps": [
        "Stack 3 distinct sound sources on the same chord progression: Low Warmth (60\u2013300 Hz), Mid Body (300 Hz\u20132.5 kHz), and Air/Shimmer (2.5 kHz+).",
        "Place an EQ on each layer and carve complementary slopes so they interlock like puzzle pieces rather than fighting.",
        "Group all 3 layers into a single Bitwig Track Group ('Pad Bus').",
        "Add gentle glue processing on the group (subtle saturation or light EQ tilt) so the three layers feel like one rich instrument.",
        "Mute each layer one by one to verify every single layer earns its place."
      ],
      "bitwig_tips": "In Bitwig EQ+, hover over the spectrum analyzer to solo a frequency band (hold Alt/check audition) and pinpoint resonant buildups quickly."
    },
    {
      "day_number": 13,
      "week_number": 2,
      "phase_name": "Week 2 \u00b7 Layering, Granular & Space",
      "title": "Organic Drift & Imperfection",
      "summary": "Counteract digital sterility with subtle analog pitch drift, micro-timing, and gentle tape/harmonic saturation.",
      "duration_minutes": 25,
      "plugin_slots": [
        "Modulation/FX",
        "Utility/Dynamics",
        "Delay"
      ],
      "steps": [
        "Choose a clean digital synth or pad layer that feels slightly too polished or static.",
        "Add ultra-subtle pitch drift (+/- 3 to 8 cents) using a slow Random modulator or a tape/chorus plugin.",
        "Introduce gentle harmonic saturation to round off brittle digital transients.",
        "Nudge MIDI chord notes slightly off the grid (20\u201360ms strum/humanize) so voices bloom organically rather than hitting identically.",
        "A/B bypass your organic FX chain to verify it adds warmth rather than distortion."
      ],
      "bitwig_tips": "Bitwig's 'Humanize' Note FX device before any synth subtly randomizes note timing and velocity without editing your original MIDI clip."
    },
    {
      "day_number": 14,
      "week_number": 2,
      "phase_name": "Week 2 \u00b7 Layering, Granular & Space",
      "title": "Week 2 Synthesis: Contrast & Deliberate Silence",
      "summary": "Build emotional gravity by contrasting dense, expansive moments against stripped-back near-silence.",
      "duration_minutes": 35,
      "plugin_slots": [
        "Sampler/Granular",
        "Reverb",
        "Delay"
      ],
      "steps": [
        "Open a layered sketch from Week 2 and duplicate its richest 8-bar section.",
        "In the second half, strip away 70% of the layers\u2014leaving only a single distant texture or quiet reverb tail.",
        "Add one tiny, intimate sound (a soft pluck, reversed swell, or breathy texture) during the quiet pocket.",
        "Bring the full layers back in slowly over 4 bars using volume/filter swells.",
        "Update your Track Pipeline card with a 'Next Action' to move this piece into Arrangement."
      ],
      "bitwig_tips": "Silence is an instrument in ambient music: automate a Bitwig Tool's Gain (never the mixer fader) for clean volume swells so you can still mix freely later."
    },
    {
      "day_number": 15,
      "week_number": 3,
      "phase_name": "Week 3 \u00b7 Arrangement & Breaking the Loop",
      "title": "Commit to the Arranger Timeline",
      "summary": "Break out of the 8-bar loop trap by laying out a full 3-to-5 minute skeleton on Bitwig's Arranger Timeline today.",
      "duration_minutes": 35,
      "plugin_slots": [
        "Synth",
        "Reverb",
        "Utility/Dynamics"
      ],
      "steps": [
        "Pick your strongest Sketch/Layering project and switch Bitwig to Arranger View (disable Clip Launcher playback for this session).",
        "Add Cue Markers along the timeline: Intro (0:00), Emergence (0:45), Expansion (1:45), Pivot/Breath (2:45), Peak (3:30), Resolution (4:15).",
        "Copy your core loop across the entire timeline first, then aggressively mute/delete clips so sections start sparse and grow.",
        "Do NOT tweak synth patches during this session\u2014focus 100% on horizontal time and energy flow.",
        "Advance this track to the 'Arrangement' stage in your Track Pipeline."
      ],
      "bitwig_tips": "Use Bitwig's Cue Markers (right-click the timeline ruler) to map out your emotional arc before dragging clips\u2014it makes a 5-minute track feel effortless."
    },
    {
      "day_number": 16,
      "week_number": 3,
      "phase_name": "Week 3 \u00b7 Arrangement & Breaking the Loop",
      "title": "Crafting an Inviting Intro",
      "summary": "Design the first 30\u201360 seconds so the listener is immediately transported into your sonic world without rushing.",
      "duration_minutes": 30,
      "plugin_slots": [
        "Sampler/Granular",
        "Reverb",
        "Modulation/FX"
      ],
      "steps": [
        "Focus strictly on Bars 1\u201316 (or 0:00\u20130:45) of your active arrangement.",
        "Start with just 1\u20132 atmospheric anchors (e.g., noise floor + distant reversed pad or single drone note).",
        "Introduce a subtle sonic clue of the main theme\u2014such as a heavily filtered or wet version of your main melody.",
        "Draw a smooth filter-opening or volume automation curve that guides the listener naturally into the Emergence section.",
        "Close your eyes and listen from Bar 1 without looking at the screen: does it pull you in?"
      ],
      "bitwig_tips": "Try starting a track with a 4-bar reversed reverb swell of your very first chord\u2014it creates a seamless magnetic pull into Bar 1."
    },
    {
      "day_number": 17,
      "week_number": 3,
      "phase_name": "Week 3 \u00b7 Arrangement & Breaking the Loop",
      "title": "Slow-Burn Tension & Macro Automation",
      "summary": "Create a sense of journey across minutes using long, sweeping automation lanes instead of adding more tracks.",
      "duration_minutes": 30,
      "plugin_slots": [
        "Synth",
        "Modulation/FX",
        "Delay"
      ],
      "steps": [
        "Choose 2 primary instruments in your arrangement and map their most expressive parameters (filter cutoff, reverb size, feedback, wavetable position) to Track/Project Macros.",
        "Arm Automation Write in Bitwig and perform a real-time 2-minute macro pass while listening to the arrangement.",
        "Smooth out any abrupt jumps in the automation lanes so changes feel tidal and unhurried.",
        "Ensure at least one parameter rises while another recedes (e.g., as pad brightness opens, delay mix pulls back slightly).",
        "Listen back to verify the track evolves noticeably every 16 bars."
      ],
      "bitwig_tips": "Bitwig's Project-level Remote Controls (click the Project tab) let you map one master Macro to parameters across multiple tracks for unified cinematic swells."
    },
    {
      "day_number": 18,
      "week_number": 3,
      "phase_name": "Week 3 \u00b7 Arrangement & Breaking the Loop",
      "title": "The B-Section & Harmonic Pivot",
      "summary": "Prevent listener fatigue by introducing a thoughtful harmonic shift or textural contrast in the middle of your track.",
      "duration_minutes": 35,
      "plugin_slots": [
        "Synth",
        "Reverb",
        "Sampler/Granular"
      ],
      "steps": [
        "Navigate to the middle section (Pivot/Breath) of your active arrangement.",
        "Shift the harmonic center gently\u2014try moving to the relative major/minor, lifting the bass note to the 4th or 6th, or suspending on a drone.",
        "Swap the spotlight: mute your main A-section pad and let a secondary granular or pluck voice lead for 16 bars.",
        "Create a smooth 4-bar bridge back to your main theme so the return feels earned and emotional.",
        "Record any new ideas in your Track Pipeline notes."
      ],
      "bitwig_tips": "Duplicate your main chord clip, open the Piano Roll, and shift just the lowest bass note by 2 or 3 scale degrees\u2014it transforms the entire mood with zero dissonance."
    },
    {
      "day_number": 19,
      "week_number": 3,
      "phase_name": "Week 3 \u00b7 Arrangement & Breaking the Loop",
      "title": "The Art of Subtraction",
      "summary": "Make your arrangement stronger by removing unnecessary elements\u2014clarity and space are the secret to professional ambient music.",
      "duration_minutes": 25,
      "plugin_slots": [
        "Utility/Dynamics",
        "Reverb"
      ],
      "steps": [
        "Play your entire arrangement from start to finish and jot down timestamps where the mix feels crowded or monotonous.",
        "Choose at least 2 moments where you mute a persistent layer (like the sub-bass or main pad) for 8\u201316 bars.",
        "Delete or mute any track that doesn't add clear emotional or textural value.",
        "Use subtle fades on clip edges so entrances and exits feel organic rather than abrupt.",
        "Listen back to the full pass: notice how the remaining elements suddenly sound larger and more intentional."
      ],
      "bitwig_tips": "Use Bitwig's Audio Event Fades (drag the top corners of any audio clip) and crossfades to sculpt effortless, breath-like entrances."
    },
    {
      "day_number": 20,
      "week_number": 3,
      "phase_name": "Week 3 \u00b7 Arrangement & Breaking the Loop",
      "title": "Seamless Transitions & Sonic Bridges",
      "summary": "Connect your arrangement sections smoothly using reverb tails, reversed swells, and subtle textural cues.",
      "duration_minutes": 30,
      "plugin_slots": [
        "Reverb",
        "Delay",
        "Sampler/Granular"
      ],
      "steps": [
        "Identify the 3 main section boundaries in your active track.",
        "At Boundary 1, bounce a chord tail, reverse it, and align its peak right on the downbeat of the new section.",
        "At Boundary 2, automate a Delay feedback throw or Reverb mix swell on a single note right before the section drops down.",
        "At Boundary 3, introduce the next section's sound 2 bars early at low volume so the listener anticipates the shift.",
        "Listen across all three transitions continuously to confirm smooth flow."
      ],
      "bitwig_tips": "Keep a dedicated 'Transitions / Swells' audio track in your Bitwig template so you can drop reversed bounces and atmospheric risers without cluttering instrument tracks."
    },
    {
      "day_number": 21,
      "week_number": 3,
      "phase_name": "Week 3 \u00b7 Arrangement & Breaking the Loop",
      "title": "Week 3 Synthesis: Intentional Endings",
      "summary": "Close your track with care\u2014letting the final chord or texture dissolve naturally into silence so the listener lingers in the mood.",
      "duration_minutes": 30,
      "plugin_slots": [
        "Reverb",
        "Utility/Dynamics"
      ],
      "steps": [
        "Focus on the final 45\u201360 seconds of your arrangement.",
        "Gradually retire layers one by one in reverse order of how they entered, returning to your opening texture or a resolved root chord.",
        "Let your final Reverb and Delay tails decay completely into natural silence (avoid artificial abrupt master fades unless deliberate).",
        "Add 3\u20135 seconds of quiet room/tail space at the very end before the export end marker.",
        "Advance your track to the 'Mix' stage in your Track Pipeline!"
      ],
      "bitwig_tips": "Check your Master meter at the very end of the track to confirm reverb tails truly reach -inf dB before setting Bitwig's Arranger Loop/Export end marker."
    },
    {
      "day_number": 22,
      "week_number": 4,
      "phase_name": "Week 4 \u00b7 Mixing, Polish & Finishing",
      "title": "Ambient Gain Staging & Headroom",
      "summary": "Reset your balance from the ground up with generous headroom so subtle dynamics and reverb tails shine cleanly.",
      "duration_minutes": 30,
      "plugin_slots": [
        "Utility/Dynamics"
      ],
      "steps": [
        "Pull all track faders down to -inf dB in Bitwig's Mixer View (keep Master at 0 dB).",
        "Bring up your anchor element first (Sub/Main Pad) so it peaks around -14 to -12 dBFS.",
        "Gradually bring in every other layer around that anchor, aiming for the full mix peak to sit around -6 dBFS.",
        "Listen at very low speaker/headphone volume: can you still hear the core mood, bass weight, and main motif?",
        "Save a new version of your Bitwig project (e.g., `TrackName_Mix_v1.bwproject`)."
      ],
      "bitwig_tips": "Mixing ambient music at low monitoring levels reveals balance issues immediately\u2014if a subtle melody disappears quietly, it probably needs a gentle 1\u20132 dB lift."
    },
    {
      "day_number": 23,
      "week_number": 4,
      "phase_name": "Week 4 \u00b7 Mixing, Polish & Finishing",
      "title": "Taming Mud & Resonant Whistles",
      "summary": "Clean up the low-mids and hunt down piercing synth/reverb resonances that cause ear fatigue over long listens.",
      "duration_minutes": 30,
      "plugin_slots": [
        "Utility/Dynamics",
        "Modulation/FX"
      ],
      "steps": [
        "Sweep gently with a narrow EQ boost on your busiest pad and reverb return tracks to locate whistling resonances (often between 800 Hz and 4 kHz).",
        "Notch out only the genuinely harsh peaks by 2\u20134 dB (or use dynamic EQ if available).",
        "High-pass non-bass tracks gently between 80\u2013160 Hz so sub-energy stays clean and focused.",
        "Check the 200\u2013400 Hz region on the Master spectrum: if it looks heavily piled up, trim 1\u20132 dB on secondary pads.",
        "Bypass all surgical EQs together to verify the mix sounds clearer\u2014not thinner."
      ],
      "bitwig_tips": "Long ambient reverbs accumulate resonant frequencies over time\u2014putting a gentle EQ+ right AFTER your Reverb plugin keeps the wash silky."
    },
    {
      "day_number": 24,
      "week_number": 4,
      "phase_name": "Week 4 \u00b7 Mixing, Polish & Finishing",
      "title": "Bus Cohesion & Shared Space",
      "summary": "Unify disparate synths and samples into a single cohesive world using grouped buses and a shared room send.",
      "duration_minutes": 30,
      "plugin_slots": [
        "Reverb",
        "Utility/Dynamics"
      ],
      "steps": [
        "Organize your tracks into clean Bitwig Groups: Low End, Pads/Drones, Melodics, Textures/FX.",
        "Create one dedicated 'Glue Space' FX Send track with a lush, warm Reverb (high-passed at 200 Hz, low-passed at 6 kHz).",
        "Send a small amount (5\u201320%) of almost every track to this shared space so they feel recorded in the same universe.",
        "Apply very gentle bus dynamics (1\u20132 dB max gain reduction, slow attack/release) on the Pads group to smooth out swells.",
        "Check that your dynamic range still breathes naturally without pumping."
      ],
      "bitwig_tips": "In Bitwig, FX Tracks sit neatly on the right side of the mixer\u2014color-code your shared Reverb and Delay sends so you can visually scan send levels across groups."
    },
    {
      "day_number": 25,
      "week_number": 4,
      "phase_name": "Week 4 \u00b7 Mixing, Polish & Finishing",
      "title": "Warmth, Glue & Gentle Master Chain",
      "summary": "Add subtle harmonic sheen and protective limiting on the Master bus without crushing your track's delicate dynamics.",
      "duration_minutes": 30,
      "plugin_slots": [
        "Utility/Dynamics",
        "Modulation/FX"
      ],
      "steps": [
        "On the Master bus, insert a gentle broad EQ (e.g., +/- 0.5 to 1.5 dB tilt for warmth or air if needed).",
        "Add very subtle tape/analog saturation (barely audible\u2014just enough to glue transients and add silk).",
        "Insert a clean true-peak limiter at the end of the chain with ceiling at -1.0 dBTP, aiming for only 1\u20132 dB of peak catching at the loudest climax.",
        "Check integrated loudness: ambient music shines around -16 to -12 LUFS rather than brick-walled loudness.",
        "Level-match your Master chain bypass so you judge tone honestly, not just volume."
      ],
      "bitwig_tips": "Never chase loud pop LUFS targets in ambient music\u2014preserving dynamic headroom makes quiet moments feel truly intimate and expansive."
    },
    {
      "day_number": 26,
      "week_number": 4,
      "phase_name": "Week 4 \u00b7 Mixing, Polish & Finishing",
      "title": "Reference Listening & Translation",
      "summary": "Compare your track against 1\u20132 favorite ambient releases (such as S1gns Of L1fe, Carbon Based Lifeforms, or Brian Eno) to calibrate tone and pacing.",
      "duration_minutes": 30,
      "plugin_slots": [
        "Utility/Dynamics"
      ],
      "steps": [
        "Import 1\u20132 favorite ambient reference tracks onto a muted Bitwig audio track routed directly to Studio/External Out (bypassing your Master FX).",
        "Level-match the reference track down to match your mix's perceived loudness.",
        "Compare three specific things: low-end warmth, high-frequency air/softness, and stereo width.",
        "Make at most 3 small, decisive adjustments to your mix based on what you heard\u2014avoid spiraling into endless tweaks.",
        "Export a test bounce and listen on a second system (headphones, phone, or car) away from your DAW."
      ],
      "bitwig_tips": "Listening to a test bounce away from Bitwig's visual timeline is one of the fastest ways to spot pacing or mix tweaks with fresh ears."
    },
    {
      "day_number": 27,
      "week_number": 4,
      "phase_name": "Week 4 \u00b7 Mixing, Polish & Finishing",
      "title": "The Final Polish Pass",
      "summary": "Execute your short list of listening-test notes cleanly and resist the urge to reinvent the track.",
      "duration_minutes": 30,
      "plugin_slots": [
        "Utility/Dynamics",
        "Reverb"
      ],
      "steps": [
        "Review the 2\u20134 notes you wrote from your off-DAW listening test.",
        "Fix any clicks, abrupt fades, harsh moments, or volume dips cleanly on the timeline.",
        "Listen through the entire track once more from Bar 1 to silence with your hands off the mouse.",
        "If no glaring technical issue jumps out, declare the mix locked!",
        "Clean up unused muted tracks and save a final archived Bitwig project."
      ],
      "bitwig_tips": "Use Bitwig's File -> Collect and Save so all samples, impulse responses, and resampled bounces stay self-contained inside your finished project folder."
    },
    {
      "day_number": 28,
      "week_number": 4,
      "phase_name": "Week 4 \u00b7 Mixing, Polish & Finishing",
      "title": "Export, Archive & Artistic Retrospective",
      "summary": "Celebrate finishing a complete ambient track, export your master files, and capture what worked to fuel your next release.",
      "duration_minutes": 25,
      "plugin_slots": [
        "Utility/Dynamics"
      ],
      "steps": [
        "Export a 24-bit WAV master and a 320 kbps MP3 listening copy from Bitwig Studio.",
        "Move your track to the 'Finished' column in the Track Pipeline!",
        "Write a short retrospective in your session notes: Which plugin combo surprised you? Which Bitwig technique will you reuse?",
        "Save 1\u20132 favorite synth/FX chains from this track as Bitwig Presets for future sessions.",
        "Queue up your next Sketch or switch to Free Prompt mode to keep your daily ambient practice flowing."
      ],
      "bitwig_tips": "Right-click any track's device chain in Bitwig and save it as a Chain Preset\u2014over a few finished tracks, you'll build your own signature personal sound palette."
    }
  ],
  "FREE_PROMPT_MOODS": [
    {
      "mood": "Deep Space Drift",
      "key": "D Dorian",
      "bpm": 64,
      "focus": "Vast horizon reverbs and slow harmonic swells"
    },
    {
      "mood": "Rainy Window Nocturne",
      "key": "A Minor",
      "bpm": 70,
      "focus": "Warm lo-fi textures, felt plucks, and intimate space"
    },
    {
      "mood": "Bioluminescent Horizon",
      "key": "Eb Lydian",
      "bpm": 68,
      "focus": "Shimmering upper harmonics and granular clouds"
    },
    {
      "mood": "Subterranean Resonance",
      "key": "C Phrygian",
      "bpm": 60,
      "focus": "Dark sub-drones, filtered noise, and slow tension"
    },
    {
      "mood": "Morning Mist Minimalism",
      "key": "F Major 9",
      "bpm": 74,
      "focus": "Delicate sparse motifs with generous negative space"
    },
    {
      "mood": "Tape-Degraded Memory",
      "key": "G Minor",
      "bpm": 66,
      "focus": "Pitch drift, gentle saturation, and nostalgic chords"
    },
    {
      "mood": "Arctic Glass",
      "key": "B Minor",
      "bpm": 62,
      "focus": "Crystalline FM/phase overtones and frozen reverb tails"
    },
    {
      "mood": "Solar Wind Meditation",
      "key": "E Mixolydian",
      "bpm": 72,
      "focus": "Long evolving modulations and polyrhythmic delay trails"
    }
  ],
  "FREE_PROMPT_CONSTRAINTS": [
    {
      "title": "Three-Track Minimalist Study",
      "slots": [
        "Synth",
        "Reverb",
        "Delay"
      ],
      "steps": [
        "Limit yourself strictly to 3 tracks total in Bitwig: 1 Drone/Pad, 1 Texture/Echo, and 1 Sparse Motif.",
        "Load your assigned Synth as the sole melodic/harmonic generator.",
        "Use your assigned Delay and Reverb to create depth so those 3 tracks sound like a full ensemble.",
        "Arrange a complete 2-minute arc (Intro -> Bloom -> Fade) before the timer ends.",
        "Save the project or bounce a quick 2-minute audio sketch."
      ],
      "tip": "Creative limits kill decision fatigue\u2014when you only have 3 tracks, modulation and automation become your best friends."
    },
    {
      "title": "Resample Before Minute 15",
      "slots": [
        "Synth",
        "Sampler/Granular",
        "Reverb"
      ],
      "steps": [
        "Spend the first 10 minutes recording a single expressive 8-bar chord phrase with your assigned Synth.",
        "Bounce it to audio and load it into your assigned Sampler/Granular tool (or Bitwig Stretch HD).",
        "Pitch, stretch, and reverse slices to build 2 brand-new ambient layers from that one source.",
        "Unify the layers through your assigned Reverb and automate a slow filter sweep.",
        "Log what unexpected textures appeared from resampling."
      ],
      "tip": "Commiting MIDI to audio early forces you out of tweaking synth presets and into sculpting atmosphere."
    },
    {
      "title": "One-Macro Live Performance",
      "slots": [
        "Synth",
        "Modulation/FX",
        "Reverb"
      ],
      "steps": [
        "Build a lush, single-chord or 2-chord harmonic bed using your assigned Synth and Reverb.",
        "Map 4\u20136 contrasting parameters (cutoff, reverb mix, mod depth, stereo width) to a single Bitwig Project Macro.",
        "Hit Record on the Arranger Timeline and perform a continuous 3-minute emotional arc using only that one Macro.",
        "Add one subtle counter-texture during the quietest valley of your performance.",
        "Keep the live take raw\u2014resist over-editing!"
      ],
      "tip": "Performing automation in real time gives ambient tracks human phrasing that mouse-drawn straight lines rarely match."
    },
    {
      "title": "Delay Feedback Sculpture",
      "slots": [
        "Synth",
        "Delay",
        "Modulation/FX"
      ],
      "steps": [
        "Create a soft, short-decay pluck or bell sound on your assigned Synth.",
        "Route it into your assigned Delay with high feedback (65\u201385%) and insert your Modulation/FX device to color the echoes.",
        "Play only 4\u20136 notes total across 16 bars, letting the evolving delay network compose the harmony.",
        "Record the output to an audio track and carve out a warm low-mid pocket with EQ.",
        "Link this sketch to a Track Pipeline card if it sparks a bigger piece."
      ],
      "tip": "Automating delay feedback down for 2 bars before a chord change prevents clashing harmonics while preserving atmosphere."
    },
    {
      "title": "Arrangement Rescue Sprint",
      "slots": [
        "Utility/Dynamics",
        "Reverb",
        "Modulation/FX"
      ],
      "steps": [
        "Open an unfinished 8-bar loop from your Track Pipeline (or Bitwig projects folder).",
        "Copy it out to 3 minutes on the Arranger Timeline and place 4 Cue Markers.",
        "Mute at least 2 tracks in the intro and create one stripped-back breakdown in the middle.",
        "Use your assigned Reverb and Modulation/FX to craft one seamless transition between sections.",
        "Advance the track's stage or update its Next Action before closing Bitwig."
      ],
      "tip": "You don't need new ideas every day\u2014turning a 16-bar loop into a 3-minute journey is the highest-leverage ambient habit."
    }
  ],
  "CATEGORY_RULES": [
    [
      "Reverb",
      [
        "reverb",
        "verb",
        "valhalla",
        "supermassive",
        "shimmer",
        "blackhole",
        "raum",
        "pro-r",
        "neoverb",
        "crystals",
        "plate",
        "hall",
        "room",
        "spring",
        "convolv",
        "convolution",
        "space",
        "ambience",
        "phoenix",
        "nimbus",
        "seventh heaven",
        "r4",
        "tai chi",
        "solar",
        "sp2016",
        "altiverb",
        "fog convolver",
        "orilriver",
        "dragonfly"
      ]
    ],
    [
      "Delay",
      [
        "delay",
        "echo",
        "echoboy",
        "timeless",
        "replika",
        "repeater",
        "valhalladelay",
        "h-delay",
        "deja vu",
        "spaced out",
        "crystalizer",
        "other desert",
        "sandman",
        "bionic",
        "tape delay",
        "dub"
      ]
    ],
    [
      "Sampler/Granular",
      [
        "granular",
        "grain",
        "portal",
        "fragments",
        "efx fragments",
        "paulxstretch",
        "paulstretch",
        "kontakt",
        "sampler",
        "decent sampler",
        "decent",
        "spitfire",
        "labs",
        "bbc",
        "sine player",
        "sforzando",
        "quanta",
        "silophone",
        "emergence",
        "rib",
        "stutter",
        "infiltrator",
        "arcade",
        "serato sample",
        "tal-sampler",
        "grace",
        "morph",
        "palimpsest",
        "clouds"
      ]
    ],
    [
      "Synth",
      [
        "synth",
        "vital",
        "pigments",
        "serum",
        "diva",
        "repro",
        "hive",
        "zebra",
        "omnisphere",
        "keyscape",
        "trilian",
        "massive",
        "fm8",
        "absynth",
        "surge",
        "dexed",
        "odin",
        "helm",
        "tyrell",
        "podolski",
        "bazille",
        "phase plant",
        "phaseplant",
        "current",
        "dune",
        "spire",
        "sylenth",
        "analog lab",
        "juno",
        "jupiter",
        "prophet",
        "oberheim",
        "minimoog",
        "moog",
        "buchla",
        "cs-80",
        "dx7",
        "mellotron",
        "piano",
        "pianoteq",
        "rhodes",
        "wurlitzer",
        "organ",
        "b-3",
        "strings",
        "pad",
        "drone",
        "wavetable",
        "modular",
        "vcv",
        "cardinal",
        "cherry",
        "korg",
        "roland",
        "tal-u-no",
        "ob-xd",
        "pg-8x",
        "pendulate",
        "generate",
        "monark",
        "razor",
        "form",
        "kontour",
        "prism",
        "spark",
        "acid",
        "303",
        "sh-101"
      ]
    ],
    [
      "Modulation/FX",
      [
        "chorus",
        "flanger",
        "phaser",
        "tremolo",
        "vibrato",
        "rotary",
        "leslie",
        "filter",
        "shaper",
        "shaperbox",
        "rc-20",
        "retro color",
        "sketchcassette",
        "chowtape",
        "tape",
        "vinyl",
        "lo-fi",
        "lofi",
        "microshift",
        "panman",
        "pancake",
        "pan",
        "widener",
        "wider",
        "dimension",
        "ring",
        "freq",
        "pitch",
        "harmonizer",
        "thermal",
        "saturat",
        "decimort",
        "bitcrush",
        "distort",
        "overdrive",
        "fuzz",
        "tube",
        "guitar",
        "amp",
        "pedal",
        "effectrix",
        "looperator",
        "turnado",
        "wow",
        "flutter",
        "cassette",
        "super vhs",
        "magic switch",
        "coda",
        "finisher",
        "multi-fx"
      ]
    ],
    [
      "Utility/Dynamics",
      [
        "eq",
        "pro-q",
        "pro-c",
        "pro-l",
        "pro-mb",
        "pro-ds",
        "pro-g",
        "compressor",
        "comp",
        "limiter",
        "maximizer",
        "ozone",
        "neutron",
        "tdr",
        "nova",
        "kotelnikov",
        "molot",
        "slickeq",
        "span",
        "meter",
        "loudness",
        "youlean",
        "insight",
        "utility",
        "gain",
        "trim",
        "clip",
        "clipper",
        "gate",
        "expander",
        "transient",
        "de-esser",
        "deesser",
        "soothe",
        "gulfoss",
        "gullfoss",
        "trackspacer",
        "ssl",
        "1176",
        "la-2a",
        "la2a",
        "api",
        "neve",
        "pultec",
        "channel",
        "console",
        "bus",
        "master",
        "dither"
      ]
    ]
  ],
  "IGNORED_DLL_PREFIXES": [
    "vcruntime",
    "msvcp",
    "msvcr",
    "api-ms-",
    "concrt",
    "ucrtbase",
    "d3d",
    "qt5",
    "qt6",
    "lib",
    "unins",
    "uninstall",
    "updater",
    "crashpad",
    "sqlite",
    "zlib"
  ]
};
