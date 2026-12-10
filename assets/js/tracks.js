/**
 * Centralized catalog of all SereneMind wellness categories and audio tracks.
 * Paths are relative to project root and resolved with SERENE_BASE.
 */
window.SERENE_BASE = document.body?.dataset?.basePath || '';

window.SERENE_CATEGORIES = [
    { id: 'breathing', name: 'Breathing', page: 'pages/breathing.html', description: 'Guided breathwork soundscapes to steady your nervous system.' },
    { id: 'daily-calm', name: 'Daily Calm', page: 'pages/Daily_Calm.html', description: 'Gentle morning and sunset atmospheres for everyday balance.' },
    { id: 'meditation', name: 'Meditation', page: 'pages/Meditation.html', description: 'Mindful resonance and stillness for deeper awareness.' },
    { id: 'better-sleep', name: 'Better Sleep', page: 'pages/BetterSleep.html', description: 'Soothing night lullabies crafted for restorative rest.' },
    { id: 'focus', name: 'Focus', page: 'pages/Focus.html', description: 'Warm ambient tones for deep work and calm concentration.' },
    { id: 'relaxation', name: 'Relaxation', page: 'pages/Relaxation.html', description: 'Natural streams, forests, and birdsong to unwind.' }
];

window.SERENE_TRACKS = [
    // Breathing
    { id: 'br-1', category: 'breathing', title: 'Beautiful Calming', file: 'assets/audio/Beautiful Calming.mp3', image: 'assets/images/beautifulcalming.jpg', duration: '01:18', desc: 'Soft harmonic cues to steady shallow breathing and ease tension.' },
    { id: 'br-2', category: 'breathing', title: 'Letting Go', file: 'assets/audio/LettingGo.mp3', image: 'assets/images/lettinggo.jpg', duration: '02:24', desc: 'Slow-release ambient cadence for unburdening restless thoughts.' },
    { id: 'br-3', category: 'breathing', title: 'Love Breathing Atmosphere', file: 'assets/audio/Love Breathing Atmosphere.mp3', image: 'assets/images/breathingatmosphere.jpg', duration: '03:30', desc: 'Warm, spacious tones for heart-centered diaphragmatic breath.' },
    { id: 'br-4', category: 'breathing', title: 'Pranayama', file: 'assets/audio/pranayama.mp3', image: 'assets/images/pranayama.jpg', duration: '01:07', desc: 'Balanced rhythmic stillness for alternate-nostril breathwork.' },
    { id: 'br-5', category: 'breathing', title: 'Deep Breathing', file: 'assets/audio/DeepBreathing.mp3', image: 'assets/images/deepbreathing.jpg', duration: '02:48', desc: 'Grounded low-frequency warmth for extended six-second exhales.' },

    // Daily Calm
    { id: 'dc-1', category: 'daily-calm', title: 'Morning SeaShore', file: 'assets/audio/SeaShore.mp3', image: 'assets/images/seashore.jpg', duration: '00:54', desc: 'Gentle coastal tide wash to open the day with clarity.' },
    { id: 'dc-2', category: 'daily-calm', title: 'SunRise', file: 'assets/audio/SunRise.mp3', image: 'assets/images/sunrise.jpg', duration: '03:03', desc: 'Luminous morning pads crafted to gently uplift low energy.' },
    { id: 'dc-3', category: 'daily-calm', title: 'Indian Temple', file: 'assets/audio/Indian Temple.mp3', image: 'assets/images/indiantemple.jpg', duration: '01:32', desc: 'Sacred courtyard resonance for a centered midday pause.' },
    { id: 'dc-4', category: 'daily-calm', title: 'Calm Beach Waves', file: 'assets/audio/Calm Beach Waves.mp3', image: 'assets/images/beachwaves.jpg', duration: '01:40', desc: 'Measured shoreline swells for steady emotional equilibrium.' },
    { id: 'dc-5', category: 'daily-calm', title: 'Sunset', file: 'assets/audio/Sunset.mp3', image: 'assets/images/sunset.jpg', duration: '03:05', desc: 'Warm twilight harmonics for transitioning out of work.' },

    // Meditation
    { id: 'md-1', category: 'meditation', title: 'Peace Of Mind', file: 'assets/audio/Peaceofmind.mp3', image: 'assets/images/peaceofmind.jpg', duration: '02:15', desc: 'Quiet acoustic stillness to anchor wandering attention.' },
    { id: 'md-2', category: 'meditation', title: 'Peaceful Healing', file: 'assets/audio/Peaceful_healing.mp3', image: 'assets/images/peacefullhealing.jpg', duration: '02:59', desc: 'Restorative harmonic overtones for gentle emotional repair.' },
    { id: 'md-3', category: 'meditation', title: 'Aura Essence', file: 'assets/audio/Aura_essence.mp3', image: 'assets/images/auraessencee.jpg', duration: '02:50', desc: 'Spacious resonant drones tuned for open-awareness practice.' },
    { id: 'md-4', category: 'meditation', title: 'Zen Meditation', file: 'assets/audio/ZenMeditation.mp3', image: 'assets/images/senmeditation.jpg', duration: '02:16', desc: 'Minimalist temple stillness for seated breath observation.' },
    { id: 'md-5', category: 'meditation', title: 'Spring Breeze', file: 'assets/audio/Spring_breeze.mp3', image: 'assets/images/springbreeze.jpg', duration: '06:43', desc: 'Extended airy soundscape for unhurried body-scan sessions.' },

    // Better Sleep
    { id: 'bs-1', category: 'better-sleep', title: 'Forest Lullaby', file: 'assets/audio/forest_lullaby.mp3', image: 'assets/images/Dancingtrees.jpeg', duration: '02:18', desc: 'Soft nocturnal woodland calm to quiet late-night thoughts.' },
    { id: 'bs-2', category: 'better-sleep', title: 'Sleep Lullaby', file: 'assets/audio/sleep_lullaby.mp3', image: 'assets/images/sleeplullaby.jpg', duration: '05:50', desc: 'Slow, enveloping notes designed to ease you into slumber.' },
    { id: 'bs-3', category: 'better-sleep', title: 'Peaceful Sleep', file: 'assets/audio/Peacefull Sleep.mp3', image: 'assets/images/peacefulsleep.jpg', duration: '05:00', desc: 'Velvety night ambience for uninterrupted deep rest.' },
    { id: 'bs-4', category: 'better-sleep', title: 'Deepflow Essence', file: 'assets/audio/Deepflow essence.mp3', image: 'assets/images/deepflowessence.jpg', duration: '04:00', desc: 'Low-register warmth tuned for restorative sleep cycles.' },
    { id: 'bs-5', category: 'better-sleep', title: 'Very Deep Sleep', file: 'assets/audio/Very deep_sleep.mp3', image: 'assets/images/verydeepsleep.jpg', duration: '04:20', desc: 'Subtle midnight drift for heavy, motionless rest.' },

    // Focus
    { id: 'fc-1', category: 'focus', title: 'Deep Meditation', file: 'assets/audio/Deep Meditation.mp3', image: 'assets/images/deepmeditation.webp', duration: '03:02', desc: 'Steady ambient resonance for sustained cognitive immersion.' },
    { id: 'fc-2', category: 'focus', title: 'Warm Focus', file: 'assets/audio/Warm Focus.mp3', image: 'assets/images/Warmfocus.jpg', duration: '01:36', desc: 'Unobtrusive tonal warmth for reading, writing, and study.' },
    { id: 'fc-3', category: 'focus', title: 'Chinese Bell', file: 'assets/audio/Chinese Bell.mp3', image: 'assets/images/chinesebell.jpeg', duration: '01:07', desc: 'Crisp metallic chime intervals to sharpen mental clarity.' },
    { id: 'fc-4', category: 'focus', title: 'Forest Singing', file: 'assets/audio/Forest Singing.mp3', image: 'assets/images/forestsinging.jpg', duration: '03:00', desc: 'Natural woodland acoustics that mask environmental noise.' },
    { id: 'fc-5', category: 'focus', title: 'Birds Harmony', file: 'assets/audio/Birds Harmony.mp3', image: 'assets/images/birdsharmony.jpg', duration: '02:31', desc: 'Light morning birdsong for alert, relaxed concentration.' },

    // Relaxation
    { id: 'rx-1', category: 'relaxation', title: 'Mountain Streams', file: 'assets/audio/MountainStream.mp3', image: 'assets/images/mountainstreams.jpg', duration: '00:42', desc: 'Cool alpine creek water over smooth river stones.' },
    { id: 'rx-2', category: 'relaxation', title: 'Singing Birds', file: 'assets/audio/Singing Birds.mp3', image: 'assets/images/singingbirds.jpg', duration: '00:13', desc: 'Bright, natural meadow birdsong for an instant lift.' },
    { id: 'rx-3', category: 'relaxation', title: 'Forest Nature', file: 'assets/audio/Forest Nature.mp3', image: 'assets/images/Forestnature.jpg', duration: '03:42', desc: 'Immersive canopy rustle and woodland air for grounding.' },
    { id: 'rx-4', category: 'relaxation', title: 'Dancing Trees', file: 'assets/audio/Trees Dancing.mp3', image: 'assets/images/Dancingtrees.jpeg', duration: '01:45', desc: 'Gentle wind through leaves to release physical tension.' },
    { id: 'rx-5', category: 'relaxation', title: 'WaterFlow', file: 'assets/audio/WaterFlow.mp3', image: 'assets/images/waterflow.jpg', duration: '00:15', desc: 'Steady, soothing stream cadence for effortless unwinding.' }
];
