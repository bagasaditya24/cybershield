import React, { useState, useEffect, useRef } from 'react';
import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  SafeAreaView,
  StatusBar,
  Modal,
  ScrollView,
  Vibration,
  Platform,
  Animated,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { COLORS } from './src/theme/colors';
import { QUESTIONS } from './src/data/questions';
import { playSound } from './src/utils/sound';

const TIME_PER_QUESTION = 15; // 15 detik per soal
const MAX_HINTS = 2;          // Maksimal 2x bantuan Scan Pengirim

export default function App() {
  // Navigasi layar: 'home' | 'instructions' | 'game' | 'result'
  const [screen, setScreen] = useState('home');

  // State permainan
  const [currentIndex, setCurrentIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [highScore, setHighScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(TIME_PER_QUESTION);

  // State bantuan (Scan Pengirim)
  const [hintsLeft, setHintsLeft] = useState(MAX_HINTS);
  const [showHint, setShowHint] = useState(false);

  // State modal feedback jawaban
  const [feedback, setFeedback] = useState(null); // { isCorrect, isTimeout, points, explanation }

  // Animasi garis scanner saat hint aktif
  const scanAnim = useRef(new Animated.Value(0)).current;

  const currentQuestion = QUESTIONS[currentIndex];

  // Logika Timer hitung mundur
  useEffect(() => {
    if (screen !== 'game' || feedback !== null) return;

    if (timeLeft <= 0) {
      handleTimeout();
      return;
    }

    const timer = setInterval(() => {
      setTimeLeft((prev) => prev - 1);
    }, 1000);

    return () => clearInterval(timer);
  }, [screen, timeLeft, feedback]);

  // Animasi scanner saat hint ditekan
  useEffect(() => {
    if (showHint) {
      scanAnim.setValue(0);
      Animated.loop(
        Animated.sequence([
          Animated.timing(scanAnim, {
            toValue: 1,
            duration: 900,
            useNativeDriver: false,
          }),
          Animated.timing(scanAnim, {
            toValue: 0,
            duration: 900,
            useNativeDriver: false,
          }),
        ])
      ).start();
    } else {
      scanAnim.stopAnimation();
    }
  }, [showHint]);

  const startGame = () => {
    setCurrentIndex(0);
    setScore(0);
    setCorrectCount(0);
    setHintsLeft(MAX_HINTS);
    setShowHint(false);
    setTimeLeft(TIME_PER_QUESTION);
    setFeedback(null);
    setScreen('game');
    playSound('click');
  };

  const triggerVibrate = () => {
    if (Platform.OS !== 'web') {
      Vibration.vibrate(200);
    }
  };

  const handleTimeout = () => {
    triggerVibrate();
    playSound('wrong');
    setFeedback({
      isCorrect: false,
      isTimeout: true,
      points: 0,
      explanation: currentQuestion.explanation,
    });
  };

  const handleAnswer = (userSaysScam) => {
    if (feedback !== null) return;

    const isCorrect = userSaysScam === currentQuestion.isScam;
    let earnedPoints = 0;

    if (isCorrect) {
      // 100 poin dasar + bonus sisa waktu x 5
      playSound('correct');
      earnedPoints = 100 + timeLeft * 5;
      setScore((prev) => prev + earnedPoints);
      setCorrectCount((prev) => prev + 1);
    } else {
      triggerVibrate();
      playSound('wrong');
    }

    setFeedback({
      isCorrect,
      isTimeout: false,
      points: earnedPoints,
      explanation: currentQuestion.explanation,
    });
  };

  const handleUseHint = () => {
    if (hintsLeft > 0 && !showHint) {
      setHintsLeft((prev) => prev - 1);
      setShowHint(true);
      playSound('scan');
    }
  };

  const handleNextQuestion = () => {
    setFeedback(null);
    setShowHint(false);

    if (currentIndex + 1 < QUESTIONS.length) {
      setCurrentIndex((prev) => prev + 1);
      setTimeLeft(TIME_PER_QUESTION);
    } else {
      if (score > highScore) {
        setHighScore(score);
      }
      setScreen('result');
    }
  };

  const getRank = () => {
    if (correctCount >= 8) {
      return { title: 'PAKAR CYBERSHIELD', color: COLORS.green, icon: 'shield-check' };
    }
    if (correctCount >= 5) {
      return { title: 'DETEKTIF PEMULA', color: COLORS.yellow, icon: 'shield-half-full' };
    }
    return { title: 'WARGA RENTAN', color: COLORS.red, icon: 'shield-alert' };
  };

  const getTimerColor = () => {
    if (timeLeft <= 5) return COLORS.red;
    if (timeLeft <= 9) return COLORS.yellow;
    return COLORS.cyan;
  };

  // ==================== 1. LAYAR MENU UTAMA ====================
  const renderHome = () => (
    <View style={styles.centerContainer}>
      <View style={styles.statusBadge}>
        <View style={styles.statusDot} />
        <Text style={styles.statusText}>SYSTEM ONLINE // ENCRYPTED</Text>
      </View>

      <View style={styles.logoGlow}>
        <MaterialCommunityIcons name="shield-lock-outline" size={84} color={COLORS.cyan} />
      </View>

      <Text style={styles.title}>CYBERSHIELD</Text>
      <Text style={styles.subtitle}>DETEKTIF ANTI-PHISHING & KEAMANAN SIBER</Text>

      <View style={styles.highScoreBox}>
        <MaterialCommunityIcons name="trophy-outline" size={20} color={COLORS.yellow} />
        <Text style={styles.highScoreText}>HIGH SCORE: {highScore}</Text>
      </View>

      <TouchableOpacity style={styles.primaryBtn} onPress={startGame} activeOpacity={0.8}>
        <MaterialCommunityIcons name="play" size={22} color={COLORS.bg} />
        <Text style={styles.primaryBtnText}>MULAI MISI</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.secondaryBtn}
        onPress={() => setScreen('instructions')}
        activeOpacity={0.8}
      >
        <MaterialCommunityIcons name="book-open-variant" size={20} color={COLORS.cyan} />
        <Text style={styles.secondaryBtnText}>PETUNJUK BERMAIN</Text>
      </TouchableOpacity>

      <Text style={styles.footerVersion}>CYBERSHIELD OS v1.0 • START UP GAME EDUKASI</Text>
    </View>
  );

  // ==================== 2. LAYAR PETUNJUK ====================
  const renderInstructions = () => (
    <ScrollView contentContainerStyle={styles.scrollContainer}>
      <Text style={styles.screenHeader}>[ BRIEFING MISI ]</Text>

      <View style={styles.infoCard}>
        <Text style={styles.infoTitle}>1. Analisis 10 Pesan Masuk</Text>
        <Text style={styles.infoDesc}>
          Kamu bertugas memeriksa 10 pesan digital (WhatsApp, Email, SMS, dan Pop-Up) lalu
          memutuskan apakah pesan tersebut <Text style={{ color: COLORS.green }}>AMAN</Text> atau{' '}
          <Text style={{ color: COLORS.red }}>PENIPUAN</Text>.
        </Text>
      </View>

      <View style={styles.infoCard}>
        <Text style={styles.infoTitle}>2. Perhatikan Batas Waktu</Text>
        <Text style={styles.infoDesc}>
          Setiap kasus memiliki batas waktu <Text style={{ color: COLORS.cyan }}>15 detik</Text>.
          Semakin cepat kamu menjawab dengan benar, semakin besar bonus poin yang didapat.
        </Text>
      </View>

      <View style={styles.infoCard}>
        <Text style={styles.infoTitle}>3. Gunakan Fitur Scan Pengirim</Text>
        <Text style={styles.infoDesc}>
          Ragu dengan sebuah pesan? Kamu memiliki{' '}
          <Text style={{ color: COLORS.yellow }}>2x kesempatan bantuan</Text> untuk memindai
          kejanggalan pada pengirim atau tautan.
        </Text>
      </View>

      <TouchableOpacity
        style={styles.primaryBtn}
        onPress={() => setScreen('home')}
        activeOpacity={0.8}
      >
        <MaterialCommunityIcons name="arrow-left" size={20} color={COLORS.bg} />
        <Text style={styles.primaryBtnText}>KEMBALI KE MENU</Text>
      </TouchableOpacity>
    </ScrollView>
  );

  // ==================== 3. LAYAR PERMAINAN ====================
  const renderGame = () => {
    const progressPercent = (timeLeft / TIME_PER_QUESTION) * 100;
    const timerColor = getTimerColor();

    const scanLineTop = scanAnim.interpolate({
      inputRange: [0, 1],
      outputRange: ['0%', '95%'],
    });

    return (
      <ScrollView contentContainerStyle={styles.gameContainer}>
        {/* Header HUD */}
        <View style={styles.hudHeader}>
          <Text style={styles.hudText}>
            CASE [{String(currentIndex + 1).padStart(2, '0')}/{QUESTIONS.length}]
          </Text>
          <Text style={[styles.hudText, { color: COLORS.cyan }]}>SCORE: {score}</Text>
        </View>

        {/* Progress Bar Timer */}
        <View style={styles.timerRow}>
          <View style={styles.progressTrack}>
            <View
              style={[
                styles.progressFill,
                { width: `${progressPercent}%`, backgroundColor: timerColor },
              ]}
            />
          </View>
          <Text style={[styles.timerText, { color: timerColor }]}>
            00:{String(timeLeft).padStart(2, '0')}s
          </Text>
        </View>

        {/* Kartu Simulasi Pesan */}
        <View style={styles.messageCard}>
          {showHint && (
            <Animated.View style={[styles.scanLine, { top: scanLineTop }]} />
          )}

          <View style={styles.packetHeader}>
            <MaterialCommunityIcons name="radar" size={16} color={COLORS.cyan} />
            <Text style={styles.packetTitle}>
              INCOMING PACKET // {currentQuestion.media}
            </Text>
          </View>

          <View style={styles.divider} />

          <Text style={styles.senderLabel}>FROM:</Text>
          <Text style={styles.senderValue}>{currentQuestion.sender}</Text>

          <View style={styles.messageBubble}>
            <Text style={styles.messageText}>"{currentQuestion.message}"</Text>
          </View>

          {currentQuestion.attachment && (
            <View style={styles.attachmentBox}>
              <MaterialCommunityIcons
                name="file-alert-outline"
                size={20}
                color={COLORS.yellow}
              />
              <Text style={styles.attachmentText}>{currentQuestion.attachment}</Text>
            </View>
          )}
        </View>

        {/* Kotak Hasil Scan (Hint) */}
        {showHint ? (
          <View style={styles.hintResultBox}>
            <MaterialCommunityIcons name="magnify-scan" size={20} color={COLORS.yellow} />
            <Text style={styles.hintResultText}>{currentQuestion.hint}</Text>
          </View>
        ) : (
          <TouchableOpacity
            style={[styles.hintBtn, hintsLeft === 0 && styles.hintBtnDisabled]}
            onPress={handleUseHint}
            disabled={hintsLeft === 0}
            activeOpacity={0.8}
          >
            <MaterialCommunityIcons
              name="magnify-scan"
              size={18}
              color={hintsLeft > 0 ? COLORS.yellow : COLORS.textSecondary}
            />
            <Text
              style={[
                styles.hintBtnText,
                hintsLeft === 0 && { color: COLORS.textSecondary },
              ]}
            >
              SCAN PENGIRIM (SISA: {hintsLeft}x)
            </Text>
          </TouchableOpacity>
        )}

        {/* Tombol Keputusan */}
        <View style={styles.actionRow}>
          <TouchableOpacity
            style={[styles.actionBtn, styles.safeBtn]}
            onPress={() => handleAnswer(false)}
            activeOpacity={0.8}
          >
            <MaterialCommunityIcons name="check-decagram" size={26} color={COLORS.green} />
            <Text style={[styles.actionBtnTitle, { color: COLORS.green }]}>AMAN</Text>
            <Text style={styles.actionBtnSub}>VERIFIED</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.actionBtn, styles.scamBtn]}
            onPress={() => handleAnswer(true)}
            activeOpacity={0.8}
          >
            <MaterialCommunityIcons name="alert-octagon" size={26} color={COLORS.red} />
            <Text style={[styles.actionBtnTitle, { color: COLORS.red }]}>PENIPUAN</Text>
            <Text style={styles.actionBtnSub}>THREAT</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    );
  };

  // ==================== 4. LAYAR HASIL AKHIR ====================
  const renderResult = () => {
    const rank = getRank();
    return (
      <View style={styles.centerContainer}>
        <Text style={styles.screenHeader}>[ MISI SELESAI ]</Text>

        <View style={[styles.rankCard, { borderColor: rank.color }]}>
          <MaterialCommunityIcons name={rank.icon} size={64} color={rank.color} />
          <Text style={[styles.rankTitle, { color: rank.color }]}>{rank.title}</Text>

          <View style={styles.statsRow}>
            <View style={styles.statItem}>
              <Text style={styles.statLabel}>TOTAL SKOR</Text>
              <Text style={styles.statValue}>{score}</Text>
            </View>
            <View style={styles.statItem}>
              <Text style={styles.statLabel}>BENAR</Text>
              <Text style={styles.statValue}>
                {correctCount}/{QUESTIONS.length}
              </Text>
            </View>
          </View>
        </View>

        <TouchableOpacity style={styles.primaryBtn} onPress={startGame} activeOpacity={0.8}>
          <MaterialCommunityIcons name="restart" size={22} color={COLORS.bg} />
          <Text style={styles.primaryBtnText}>MAIN LAGI</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.secondaryBtn}
          onPress={() => setScreen('home')}
          activeOpacity={0.8}
        >
          <MaterialCommunityIcons name="home-outline" size={20} color={COLORS.cyan} />
          <Text style={styles.secondaryBtnText}>MENU UTAMA</Text>
        </TouchableOpacity>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="light-content" backgroundColor={COLORS.bg} />
      <View style={styles.wrapper}>
        {screen === 'home' && renderHome()}
        {screen === 'instructions' && renderInstructions()}
        {screen === 'game' && renderGame()}
        {screen === 'result' && renderResult()}
      </View>

      {/* ==================== 5. MODAL FEEDBACK JAWABAN ==================== */}
      <Modal visible={feedback !== null} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View
            style={[
              styles.modalCard,
              { borderColor: feedback?.isCorrect ? COLORS.green : COLORS.red },
            ]}
          >
            <MaterialCommunityIcons
              name={feedback?.isCorrect ? 'check-circle-outline' : 'close-circle-outline'}
              size={54}
              color={feedback?.isCorrect ? COLORS.green : COLORS.red}
            />

            <Text
              style={[
                styles.modalTitle,
                { color: feedback?.isCorrect ? COLORS.green : COLORS.red },
              ]}
            >
              {feedback?.isTimeout
                ? 'WAKTU HABIS!'
                : feedback?.isCorrect
                ? 'ANALISIS TEPAT!'
                : 'ANALISIS KELIRU!'}
            </Text>

            {feedback?.isCorrect && (
              <Text style={styles.pointsBadge}>+{feedback.points} POIN</Text>
            )}

            <View style={styles.explanationBox}>
              <Text style={styles.explanationLabel}>LAPORAN KEAMANAN:</Text>
              <Text style={styles.explanationText}>{feedback?.explanation}</Text>
            </View>

            <TouchableOpacity
              style={styles.primaryBtn}
              onPress={handleNextQuestion}
              activeOpacity={0.8}
            >
              <Text style={styles.primaryBtnText}>
                {currentIndex + 1 < QUESTIONS.length ? 'KASUS BERIKUTNYA' : 'LIHAT HASIL AKHIR'}
              </Text>
              <MaterialCommunityIcons name="arrow-right" size={20} color={COLORS.bg} />
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const monoFont = Platform.OS === 'ios' ? 'Courier' : 'monospace';

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.bg,
  },
  wrapper: {
    flex: 1,
    width: '100%',
    maxWidth: 460, // Agar rapi berbentuk layar HP saat dibuka di browser laptop
    alignSelf: 'center',
    paddingHorizontal: 20,
    paddingTop: Platform.OS === 'android' ? 35 : 15,
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  scrollContainer: {
    paddingVertical: 20,
  },
  gameContainer: {
    paddingBottom: 30,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.cyanDim,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: COLORS.cyan,
    marginBottom: 24,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: COLORS.green,
    marginRight: 8,
  },
  statusText: {
    color: COLORS.cyan,
    fontFamily: monoFont,
    fontSize: 11,
    fontWeight: 'bold',
  },
  logoGlow: {
    width: 130,
    height: 130,
    borderRadius: 65,
    backgroundColor: COLORS.cyanDim,
    borderWidth: 2,
    borderColor: COLORS.cyan,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
  },
  title: {
    fontSize: 34,
    fontWeight: '900',
    color: COLORS.textPrimary,
    letterSpacing: 3,
    fontFamily: monoFont,
  },
  subtitle: {
    fontSize: 12,
    color: COLORS.cyan,
    letterSpacing: 1,
    marginTop: 6,
    marginBottom: 24,
    textAlign: 'center',
    fontFamily: monoFont,
  },
  highScoreBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.card,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
    marginBottom: 30,
    gap: 8,
  },
  highScoreText: {
    color: COLORS.yellow,
    fontFamily: monoFont,
    fontWeight: 'bold',
    fontSize: 14,
  },
  primaryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.cyan,
    width: '100%',
    paddingVertical: 15,
    borderRadius: 12,
    marginBottom: 14,
    gap: 8,
  },
  primaryBtnText: {
    color: COLORS.bg,
    fontWeight: '900',
    fontSize: 15,
    letterSpacing: 1,
    fontFamily: monoFont,
  },
  secondaryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'transparent',
    borderWidth: 1.5,
    borderColor: COLORS.cyan,
    width: '100%',
    paddingVertical: 14,
    borderRadius: 12,
    marginBottom: 14,
    gap: 8,
  },
  secondaryBtnText: {
    color: COLORS.cyan,
    fontWeight: 'bold',
    fontSize: 14,
    letterSpacing: 1,
    fontFamily: monoFont,
  },
  footerVersion: {
    position: 'absolute',
    bottom: 16,
    color: COLORS.textSecondary,
    fontSize: 11,
    fontFamily: monoFont,
  },
  screenHeader: {
    color: COLORS.cyan,
    fontFamily: monoFont,
    fontSize: 20,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 20,
    letterSpacing: 2,
  },
  infoCard: {
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
    borderLeftWidth: 3,
    borderLeftColor: COLORS.cyan,
    borderRadius: 10,
    padding: 16,
    marginBottom: 14,
  },
  infoTitle: {
    color: COLORS.textPrimary,
    fontWeight: 'bold',
    fontSize: 15,
    marginBottom: 6,
  },
  infoDesc: {
    color: COLORS.textSecondary,
    fontSize: 13.5,
    lineHeight: 20,
  },
  hudHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  hudText: {
    color: COLORS.textPrimary,
    fontFamily: monoFont,
    fontWeight: 'bold',
    fontSize: 14,
  },
  timerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
    gap: 10,
  },
  progressTrack: {
    flex: 1,
    height: 10,
    backgroundColor: COLORS.card,
    borderRadius: 5,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
  },
  progressFill: {
    height: '100%',
    borderRadius: 5,
  },
  timerText: {
    fontFamily: monoFont,
    fontWeight: 'bold',
    fontSize: 13,
    width: 55,
    textAlign: 'right',
  },
  messageCard: {
    backgroundColor: COLORS.card,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: COLORS.cyan,
    padding: 18,
    marginBottom: 16,
    overflow: 'hidden',
    position: 'relative',
  },
  scanLine: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: 2,
    backgroundColor: COLORS.yellow,
    opacity: 0.7,
    zIndex: 10,
  },
  packetHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  packetTitle: {
    color: COLORS.cyan,
    fontFamily: monoFont,
    fontSize: 12,
    fontWeight: 'bold',
  },
  divider: {
    height: 1,
    backgroundColor: COLORS.cardBorder,
    marginVertical: 12,
  },
  senderLabel: {
    color: COLORS.textSecondary,
    fontFamily: monoFont,
    fontSize: 11,
  },
  senderValue: {
    color: COLORS.textPrimary,
    fontFamily: monoFont,
    fontSize: 14,
    fontWeight: 'bold',
    marginBottom: 14,
  },
  messageBubble: {
    backgroundColor: '#0D1321',
    padding: 14,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
  },
  messageText: {
    color: COLORS.textPrimary,
    fontSize: 15,
    lineHeight: 22,
  },
  attachmentBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.yellowDim,
    borderWidth: 1,
    borderColor: COLORS.yellow,
    borderRadius: 8,
    padding: 10,
    marginTop: 12,
    gap: 8,
  },
  attachmentText: {
    color: COLORS.yellow,
    fontFamily: monoFont,
    fontSize: 12,
    flex: 1,
  },
  hintBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.yellowDim,
    borderWidth: 1,
    borderColor: COLORS.yellow,
    borderRadius: 10,
    paddingVertical: 11,
    marginBottom: 20,
    gap: 8,
  },
  hintBtnDisabled: {
    backgroundColor: COLORS.card,
    borderColor: COLORS.cardBorder,
  },
  hintBtnText: {
    color: COLORS.yellow,
    fontFamily: monoFont,
    fontWeight: 'bold',
    fontSize: 13,
  },
  hintResultBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: COLORS.yellowDim,
    borderWidth: 1,
    borderColor: COLORS.yellow,
    borderRadius: 10,
    padding: 12,
    marginBottom: 20,
    gap: 10,
  },
  hintResultText: {
    color: COLORS.textPrimary,
    fontSize: 13,
    lineHeight: 19,
    flex: 1,
  },
  actionRow: {
    flexDirection: 'row',
    gap: 12,
  },
  actionBtn: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 16,
    borderRadius: 12,
    borderWidth: 1.5,
  },
  safeBtn: {
    backgroundColor: COLORS.greenDim,
    borderColor: COLORS.green,
  },
  scamBtn: {
    backgroundColor: COLORS.redDim,
    borderColor: COLORS.red,
  },
  actionBtnTitle: {
    fontFamily: monoFont,
    fontWeight: '900',
    fontSize: 16,
    marginTop: 6,
  },
  actionBtnSub: {
    color: COLORS.textSecondary,
    fontFamily: monoFont,
    fontSize: 10,
    marginTop: 2,
  },
  rankCard: {
    width: '100%',
    backgroundColor: COLORS.card,
    borderRadius: 16,
    borderWidth: 2,
    padding: 24,
    alignItems: 'center',
    marginBottom: 24,
  },
  rankTitle: {
    fontFamily: monoFont,
    fontSize: 20,
    fontWeight: '900',
    marginTop: 12,
    marginBottom: 20,
    letterSpacing: 1.5,
  },
  statsRow: {
    flexDirection: 'row',
    width: '100%',
    justifyContent: 'space-around',
    borderTopWidth: 1,
    borderTopColor: COLORS.cardBorder,
    paddingTop: 16,
  },
  statItem: {
    alignItems: 'center',
  },
  statLabel: {
    color: COLORS.textSecondary,
    fontFamily: monoFont,
    fontSize: 11,
  },
  statValue: {
    color: COLORS.textPrimary,
    fontFamily: monoFont,
    fontSize: 24,
    fontWeight: 'bold',
    marginTop: 4,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(5, 8, 15, 0.88)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalCard: {
    width: '100%',
    maxWidth: 420,
    backgroundColor: COLORS.card,
    borderRadius: 16,
    borderWidth: 2,
    padding: 22,
    alignItems: 'center',
  },
  modalTitle: {
    fontFamily: monoFont,
    fontSize: 20,
    fontWeight: '900',
    marginTop: 10,
    letterSpacing: 1,
  },
  pointsBadge: {
    color: COLORS.cyan,
    fontFamily: monoFont,
    fontWeight: 'bold',
    fontSize: 14,
    marginTop: 4,
  },
  explanationBox: {
    width: '100%',
    backgroundColor: '#0D1321',
    borderRadius: 10,
    padding: 14,
    marginVertical: 18,
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
  },
  explanationLabel: {
    color: COLORS.cyan,
    fontFamily: monoFont,
    fontSize: 11,
    fontWeight: 'bold',
    marginBottom: 6,
  },
  explanationText: {
    color: COLORS.textPrimary,
    fontSize: 13.5,
    lineHeight: 20,
  },
});