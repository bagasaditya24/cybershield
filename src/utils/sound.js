import { createAudioPlayer } from 'expo-audio';

const SOUND_FILES = {
  click: require('../../assets/sounds/click.wav'),
  correct: require('../../assets/sounds/correct.wav'),
  wrong: require('../../assets/sounds/wrong.wav'),
  scan: require('../../assets/sounds/scan.wav'),
};

const players = {};

export function playSound(type) {
  try {
    const source = SOUND_FILES[type];
    if (!source) return;

    if (!players[type]) {
      players[type] = createAudioPlayer(source);
    }

    players[type].seekTo(0);
    players[type].play();
  } catch (error) {
    console.log('Audio error:', error);
  }
}