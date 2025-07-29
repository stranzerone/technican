import { Audio } from 'expo-av';

export const playBeep = async (beepSoundActive) => {

  try {
    console.log(beepSoundActive,'this is beep')
    if (!beepSoundActive) return;

    const { sound } = await Audio.Sound.createAsync(
      require('../../assets/music/beep.mp3') // adjust path if needed
    );

    await sound.playAsync();

    sound.setOnPlaybackStatusUpdate((status) => {
      if (status.didJustFinish) {
        sound.unloadAsync();
      }
    });
  } catch (error) {
    console.warn('Beep sound failed:', error);
  }
};
