import { Feather, Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import {
  RecordingPresets,
  requestRecordingPermissionsAsync,
  setAudioModeAsync,
  useAudioRecorder,
  useAudioRecorderState,
} from "expo-audio";
import * as DocumentPicker from "expo-document-picker";
import * as ImagePicker from "expo-image-picker";
import * as Location from "expo-location";
import { router } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Animated,
  Easing,
  Image,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useLanguage } from "../Providers/LanguageContext";
import { useReport } from "../Providers/ReportContext";

const COPY = {
  en: {
    title: "Describe the Case",
    subtitle: "Write, record, or attach evidence",
    placeholder: "Write the case details here...",
    previous: "Previous",
    submit: "Submit",
    location: "Share location",
    textMode: "Text",
    mediaMode: "Media",
    audioMode: "Audio",
    takePhoto: "Take photo",
    recordVideo: "Record video",
    pickMedia: "Pick image/video",
    pickFile: "Pick file evidence",
    startRecording: "Start recording",
    stopRecording: "Stop recording",
    evidence: "Attached evidence",
    noEvidence: "No evidence added yet.",
    locationReady: "Location captured",
    locationMissing: "Location not added yet",
    validationTitle: "Missing details",
    validationMessage: "Please write the case or attach at least one file.",
    uploadFailed: "Upload failed",
    recordingNow: "Recording...",
    notRecording: "Not recording",
    successTitle: "Success",
    permissionTitle: "Permission",
    errorTitle: "Error",
    submitting: "Submitting...",
    working: "Working...",
  },
  rw: {
    title: "Andika Ibisobanuro by’Ikibazo",
    subtitle: "Andika, fata amajwi, cyangwa wongere ibimenyetso",
    placeholder: "Andika ibisobanuro by’ikibazo hano...",
    previous: "Inyuma",
    submit: "Ohereza",
    location: "Sangiza aho uri",
    textMode: "Andika",
    mediaMode: "Amashusho",
    audioMode: "Amajwi",
    takePhoto: "Fata ifoto",
    recordVideo: "Fata videwo",
    pickMedia: "Hitamo ifoto/videwo",
    pickFile: "Hitamo dosiye",
    startRecording: "Tangira gufata amajwi",
    stopRecording: "Hagarika gufata amajwi",
    evidence: "Ibimenyetso byongeweho",
    noEvidence: "Nta bimenyetso byongeweho.",
    locationReady: "Aho uri hafashwe",
    locationMissing: "Aho uri ntiharafatwa",
    validationTitle: "Hari ibibura",
    validationMessage: "Andika ikibazo cyangwa wongereho nibura dosiye imwe.",
    uploadFailed: "Kohereza byanze",
    recordingNow: "Birafata amajwi...",
    notRecording: "Ntabwo iri gufata amajwi",
    successTitle: "Byakunze",
    permissionTitle: "Uruhushya",
    errorTitle: "Ikosa",
    submitting: "Biroherezwa...",
    working: "Birakorwa...",
  },
  fr: {
    title: "Décrire le cas",
    subtitle: "Écrire, enregistrer ou joindre des preuves",
    placeholder: "Écrivez les détails du cas ici...",
    previous: "Retour",
    submit: "Soumettre",
    location: "Partager la position",
    textMode: "Texte",
    mediaMode: "Média",
    audioMode: "Audio",
    takePhoto: "Prendre une photo",
    recordVideo: "Enregistrer une vidéo",
    pickMedia: "Choisir image/vidéo",
    pickFile: "Choisir un fichier",
    startRecording: "Démarrer l’enregistrement",
    stopRecording: "Arrêter l’enregistrement",
    evidence: "Preuves jointes",
    noEvidence: "Aucune preuve ajoutée.",
    locationReady: "Position enregistrée",
    locationMissing: "Position non ajoutée",
    validationTitle: "Informations manquantes",
    validationMessage: "Veuillez écrire le cas ou joindre au moins un fichier.",
    uploadFailed: "Échec de l’envoi",
    recordingNow: "Enregistrement...",
    notRecording: "Pas d’enregistrement",
    successTitle: "Succès",
    permissionTitle: "Permission",
    errorTitle: "Erreur",
    submitting: "Envoi en cours...",
    working: "Traitement...",
  },
};

const MODES = ["text", "media", "audio"];

const FONT_REGULAR = Platform.select({
  ios: "Avenir Next",
  android: "sans-serif",
  default: "System",
});

const FONT_MEDIUM = Platform.select({
  ios: "Avenir Next",
  android: "sans-serif-medium",
  default: "System",
});

function makeId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function formatBytes(bytes = 0) {
  if (!bytes) return "";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  if (bytes < 1024 * 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  return `${(bytes / (1024 * 1024 * 1024)).toFixed(1)} GB`;
}

function guessMimeType(name = "") {
  const lower = name.toLowerCase();

  if (lower.endsWith(".jpg") || lower.endsWith(".jpeg")) return "image/jpeg";
  if (lower.endsWith(".png")) return "image/png";
  if (lower.endsWith(".webp")) return "image/webp";
  if (lower.endsWith(".mp4")) return "video/mp4";
  if (lower.endsWith(".mov")) return "video/quicktime";
  if (lower.endsWith(".mp3")) return "audio/mpeg";
  if (lower.endsWith(".m4a")) return "audio/mp4";
  if (lower.endsWith(".wav")) return "audio/wav";
  if (lower.endsWith(".pdf")) return "application/pdf";
  if (lower.endsWith(".doc")) return "application/msword";
  if (lower.endsWith(".docx")) {
    return "application/vnd.openxmlformats-officedocument.wordprocessingml.document";
  }
  if (lower.endsWith(".txt")) return "text/plain";

  return "application/octet-stream";
}

export default function CaseDetailsScreen() {
  const { language } = useLanguage();
  const text = useMemo(() => COPY[language] || COPY.en, [language]);

  const {
    report,
    updateReport,
    addEvidence,
    removeEvidence,
    submitReport,
    resetReport,
    submitting,
  } = useReport();

  const [busy, setBusy] = useState(false);

  const recorder = useAudioRecorder(RecordingPresets.HIGH_QUALITY);
  const recorderState = useAudioRecorderState(recorder);

  const fadeAnim = useRef(new Animated.Value(0)).current;
  const moveAnim = useRef(new Animated.Value(14)).current;

  const mode = report.input_mode || "text";
  const details = report.details || "";
  const evidence = report.evidence || [];
  const locationData =
    report.latitude != null && report.longitude != null
      ? {
          latitude: Number(report.latitude),
          longitude: Number(report.longitude),
        }
      : null;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 500,
        easing: Easing.out(Easing.ease),
        useNativeDriver: true,
      }),
      Animated.timing(moveAnim, {
        toValue: 0,
        duration: 620,
        easing: Easing.out(Easing.ease),
        useNativeDriver: true,
      }),
    ]).start();
  }, [fadeAnim, moveAnim]);

  useEffect(() => {
    if (language) {
      updateReport({ language });
    }
  }, [language, updateReport]);

  const handleBack = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace("/case-type");
    }
  };

  const addEvidenceItems = (items) => {
    addEvidence(items);
  };

  const normalizeItem = (asset, source) => {
    const name = asset.fileName || asset.name || `evidence-${Date.now()}`;

    return {
      id: makeId(),
      uri: asset.uri,
      name,
      mimeType: asset.mimeType || guessMimeType(name),
      size: asset.fileSize || asset.size || 0,
      source,
    };
  };

  const handleTakePhoto = async () => {
    try {
      setBusy(true);

      const permission = await ImagePicker.requestCameraPermissionsAsync();
      if (!permission.granted) {
        Alert.alert(text.permissionTitle, "Camera permission is required.");
        return;
      }

      const result = await ImagePicker.launchCameraAsync({
        mediaTypes: ["images"],
        quality: 0.8,
        allowsEditing: false,
      });

      if (!result.canceled && result.assets?.length) {
        addEvidenceItems(
          result.assets.map((asset) => normalizeItem(asset, "camera-photo"))
        );
        updateReport({ input_mode: "media" });
      }
    } catch (error) {
      console.log("handleTakePhoto error =", error);
      Alert.alert(text.errorTitle, "Could not open camera.");
    } finally {
      setBusy(false);
    }
  };

  const handleRecordVideo = async () => {
    try {
      setBusy(true);

      const permission = await ImagePicker.requestCameraPermissionsAsync();
      if (!permission.granted) {
        Alert.alert(text.permissionTitle, "Camera permission is required.");
        return;
      }

      const result = await ImagePicker.launchCameraAsync({
        mediaTypes: ["videos"],
        quality: 1,
        videoMaxDuration: 120,
      });

      if (!result.canceled && result.assets?.length) {
        addEvidenceItems(
          result.assets.map((asset) => normalizeItem(asset, "camera-video"))
        );
        updateReport({ input_mode: "media" });
      }
    } catch (error) {
      console.log("handleRecordVideo error =", error);
      Alert.alert(text.errorTitle, "Could not start video recording.");
    } finally {
      setBusy(false);
    }
  };

  const handlePickMedia = async () => {
    try {
      setBusy(true);

      const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permission.granted) {
        Alert.alert(text.permissionTitle, "Media library permission is required.");
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ["images", "videos"],
        quality: 1,
        allowsEditing: false,
      });

      if (!result.canceled && result.assets?.length) {
        addEvidenceItems(
          result.assets.map((asset) => normalizeItem(asset, "library"))
        );
        updateReport({ input_mode: "media" });
      }
    } catch (error) {
      console.log("handlePickMedia error =", error);
      Alert.alert(text.errorTitle, "Could not open gallery.");
    } finally {
      setBusy(false);
    }
  };

  const handlePickDocument = async () => {
    try {
      setBusy(true);

      const result = await DocumentPicker.getDocumentAsync({
        multiple: true,
        copyToCacheDirectory: true,
        type: [
          "image/*",
          "video/*",
          "audio/*",
          "application/pdf",
          "text/plain",
          "application/msword",
          "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        ],
      });

      if (!result.canceled && result.assets?.length) {
        addEvidenceItems(
          result.assets.map((asset) => normalizeItem(asset, "document"))
        );
      }
    } catch (error) {
      console.log("handlePickDocument error =", error);
      Alert.alert(text.errorTitle, "Could not open file picker.");
    } finally {
      setBusy(false);
    }
  };

  const startAudioRecording = async () => {
    try {
      const permission = await requestRecordingPermissionsAsync();
      if (!permission.granted) {
        Alert.alert(text.permissionTitle, "Microphone permission is required.");
        return;
      }

      await setAudioModeAsync({
        allowsRecording: true,
        playsInSilentMode: true,
      });

      await recorder.prepareToRecordAsync();
      recorder.record();

      updateReport({ input_mode: "audio" });
    } catch (error) {
      console.log("startAudioRecording error =", error);
      Alert.alert(text.errorTitle, "Could not start recording.");
    }
  };

  const stopAudioRecording = async () => {
    try {
      await recorder.stop();

      if (recorder.uri) {
        addEvidenceItems([
          {
            id: makeId(),
            uri: recorder.uri,
            name: `voice-note-${Date.now()}.m4a`,
            mimeType: "audio/mp4",
            size: 0,
            source: "audio-recording",
          },
        ]);
      }

      await setAudioModeAsync({
        allowsRecording: false,
        playsInSilentMode: true,
      });
    } catch (error) {
      console.log("stopAudioRecording error =", error);
      Alert.alert(text.errorTitle, "Could not stop recording.");
    }
  };

  const handleLocation = async () => {
    try {
      setBusy(true);

      const permission = await Location.requestForegroundPermissionsAsync();
      if (!permission.granted) {
        Alert.alert(text.permissionTitle, "Location permission is required.");
        return;
      }

      const current = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });

      updateReport({
        latitude: current.coords.latitude,
        longitude: current.coords.longitude,
      });
    } catch (error) {
      console.log("handleLocation error =", error);
      Alert.alert(text.errorTitle, "Could not get location.");
    } finally {
      setBusy(false);
    }
  };

  const handleSubmit = async () => {
    if (busy || submitting) return;

    const trimmedDetails = (details || "").trim();

    const mergedPayload = {
      ...report,
      language: language || report.language || "en",
      input_mode: mode,
      details: trimmedDetails,
      evidence,
    };

    console.log(
      "CASE DETAILS mergedPayload =",
      JSON.stringify(
        {
          ...mergedPayload,
          evidence: evidence.map((item) => ({
            id: item.id,
            name: item.name,
            mimeType: item.mimeType,
            size: item.size,
            uri: item.uri,
          })),
        },
        null,
        2
      )
    );

    if (!trimmedDetails && evidence.length === 0) {
      Alert.alert(text.validationTitle, text.validationMessage);
      return;
    }

    try {
      updateReport({
        language: mergedPayload.language,
        input_mode: mergedPayload.input_mode,
        details: mergedPayload.details,
      });

      const result = await submitReport(mergedPayload);

      console.log(
        "CASE DETAILS submit success =",
        JSON.stringify(result, null, 2)
      );

      Alert.alert(
        text.successTitle,
        result?.message || "Case submitted successfully."
      );

      resetReport();
      router.replace("/(tabs)");
    } catch (error) {
      console.log("CASE DETAILS submit error =", error);
      Alert.alert(text.uploadFailed, error?.message || "Something went wrong.");
    }
  };

  const renderModeIcon = (item, active) => {
    const color = active ? "#FFFFFF" : "#111111";

    if (item === "text") {
      return (
        <Ionicons
          name="chatbubble-ellipses-outline"
          size={22}
          color={color}
        />
      );
    }

    if (item === "media") {
      return (
        <MaterialCommunityIcons
          name="video-box"
          size={22}
          color={color}
        />
      );
    }

    return <Feather name="mic" size={20} color={color} />;
  };

  const renderModeLabel = (item) => {
    if (item === "text") return text.textMode;
    if (item === "media") return text.mediaMode;
    return text.audioMode;
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar style="dark" />

      <View style={styles.container}>
        <Animated.View
          style={[
            styles.content,
            {
              opacity: fadeAnim,
              transform: [{ translateY: moveAnim }],
            },
          ]}
        >
          <View style={styles.topBar}>
            <Pressable onPress={handleBack} style={styles.backButton}>
              <Ionicons name="arrow-back" size={20} color="#2C2245" />
            </Pressable>
          </View>

          <Text style={styles.title}>{text.title}</Text>
          <Text style={styles.subtitle}>{text.subtitle}</Text>

          <View style={styles.toolbar}>
            {MODES.map((item) => {
              const active = mode === item;

              return (
                <Pressable
                  key={item}
                  onPress={() => updateReport({ input_mode: item })}
                  style={[styles.toolBtn, active && styles.toolBtnActive]}
                >
                  {renderModeIcon(item, active)}
                  <Text
                    style={[
                      styles.toolBtnText,
                      active && styles.toolBtnTextActive,
                    ]}
                  >
                    {renderModeLabel(item)}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          <ScrollView
            style={styles.scrollArea}
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
          >
            {mode === "text" && (
              <View style={styles.editorWrap}>
                <TextInput
                  style={styles.textInput}
                  multiline
                  value={details}
                  onChangeText={(value) => updateReport({ details: value })}
                  placeholder={text.placeholder}
                  placeholderTextColor="#6B6B6B"
                  textAlignVertical="top"
                />
              </View>
            )}

            {mode === "media" && (
              <View style={styles.panelWrap}>
                <View style={styles.actionGrid}>
                  <Pressable onPress={handleTakePhoto} style={styles.actionCard}>
                    <Ionicons name="camera-outline" size={24} color="#FFFFFF" />
                    <Text style={styles.actionCardText}>{text.takePhoto}</Text>
                  </Pressable>

                  <Pressable onPress={handleRecordVideo} style={styles.actionCard}>
                    <MaterialCommunityIcons
                      name="video-outline"
                      size={24}
                      color="#FFFFFF"
                    />
                    <Text style={styles.actionCardText}>{text.recordVideo}</Text>
                  </Pressable>

                  <Pressable onPress={handlePickMedia} style={styles.actionCard}>
                    <Ionicons name="images-outline" size={24} color="#FFFFFF" />
                    <Text style={styles.actionCardText}>{text.pickMedia}</Text>
                  </Pressable>

                  <Pressable onPress={handlePickDocument} style={styles.actionCard}>
                    <Ionicons
                      name="document-attach-outline"
                      size={24}
                      color="#FFFFFF"
                    />
                    <Text style={styles.actionCardText}>{text.pickFile}</Text>
                  </Pressable>
                </View>
              </View>
            )}

            {mode === "audio" && (
              <View style={styles.panelWrap}>
                <Pressable
                  onPress={
                    recorderState.isRecording
                      ? stopAudioRecording
                      : startAudioRecording
                  }
                  style={[
                    styles.recordButton,
                    recorderState.isRecording && styles.recordButtonActive,
                  ]}
                >
                  <Feather
                    name={recorderState.isRecording ? "square" : "mic"}
                    size={22}
                    color="#FFFFFF"
                  />
                  <Text style={styles.recordButtonText}>
                    {recorderState.isRecording
                      ? text.stopRecording
                      : text.startRecording}
                  </Text>
                </Pressable>

                <Text style={styles.recordStatus}>
                  {recorderState.isRecording
                    ? `${text.recordingNow} ${Math.floor(
                        (recorderState.durationMillis || 0) / 1000
                      )}s`
                    : text.notRecording}
                </Text>

                <Pressable
                  onPress={handlePickDocument}
                  style={styles.secondaryAction}
                >
                  <Ionicons name="attach-outline" size={18} color="#FFFFFF" />
                  <Text style={styles.secondaryActionText}>{text.pickFile}</Text>
                </Pressable>
              </View>
            )}

            <Pressable onPress={handleLocation} style={styles.locationBtn}>
              <Ionicons name="location-outline" size={18} color="#FFFFFF" />
              <Text style={styles.locationBtnText}>{text.location}</Text>
            </Pressable>

            <Text style={styles.locationStatus}>
              {locationData
                ? `${text.locationReady}: ${locationData.latitude.toFixed(
                    5
                  )}, ${locationData.longitude.toFixed(5)}`
                : text.locationMissing}
            </Text>

            <View style={styles.evidenceSection}>
              <Text style={styles.evidenceTitle}>{text.evidence}</Text>

              {evidence.length === 0 ? (
                <Text style={styles.noEvidenceText}>{text.noEvidence}</Text>
              ) : (
                evidence.map((item) => {
                  const isImage = item.mimeType?.startsWith("image/");

                  return (
                    <View key={item.id} style={styles.evidenceItem}>
                      <View style={styles.evidenceLeft}>
                        {isImage ? (
                          <Image source={{ uri: item.uri }} style={styles.thumb} />
                        ) : (
                          <View style={styles.fileIconBox}>
                            <Ionicons
                              name="document-outline"
                              size={20}
                              color="#6B46D9"
                            />
                          </View>
                        )}

                        <View style={styles.evidenceMeta}>
                          <Text style={styles.evidenceName} numberOfLines={1}>
                            {item.name}
                          </Text>
                          <Text style={styles.evidenceInfo} numberOfLines={1}>
                            {item.mimeType || "file"}
                            {item.size ? ` • ${formatBytes(item.size)}` : ""}
                          </Text>
                        </View>
                      </View>

                      <Pressable
                        onPress={() => removeEvidence(item.id)}
                        style={styles.removeBtn}
                      >
                        <Ionicons name="close" size={18} color="#FFFFFF" />
                      </Pressable>
                    </View>
                  );
                })
              )}
            </View>
          </ScrollView>

          {(busy || submitting) && (
            <View style={styles.loadingRow}>
              <ActivityIndicator />
              <Text style={styles.loadingText}>
                {submitting ? text.submitting : text.working}
              </Text>
            </View>
          )}

          <View style={styles.bottomButtons}>
            <Pressable onPress={handleBack} style={styles.prevBtn}>
              <Text style={styles.prevBtnText}>{text.previous}</Text>
            </Pressable>

            <Pressable onPress={handleSubmit} style={styles.submitBtn}>
              <Text style={styles.submitBtnText}>{text.submit}</Text>
            </Pressable>
          </View>
        </Animated.View>

        <View style={styles.bottomNav}>
          <Ionicons name="home" size={20} color="#000" />
          <MaterialCommunityIcons name="square" size={18} color="#000" />
        </View>
      </View>
    </SafeAreaView>
  );
}

const BG = "#D3CAE7";
const PURPLE = "#6B46D9";

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: BG,
  },
  container: {
    flex: 1,
    backgroundColor: BG,
    justifyContent: "space-between",
  },
  content: {
    flex: 1,
    paddingHorizontal: 16,
    paddingTop: 8,
  },
  topBar: {
    width: "100%",
    alignItems: "flex-start",
    marginBottom: 4,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "rgba(255,255,255,0.72)",
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOpacity: 0.12,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  title: {
    textAlign: "center",
    fontSize: 22,
    lineHeight: 24,
    color: "#111",
    fontFamily: FONT_MEDIUM,
    fontWeight: "700",
    marginTop: 2,
  },
  subtitle: {
    textAlign: "center",
    fontSize: 12,
    lineHeight: 16,
    color: "#3E3E3E",
    fontFamily: FONT_REGULAR,
    marginTop: 2,
    marginBottom: 10,
  },
  toolbar: {
    minHeight: 52,
    borderRadius: 12,
    backgroundColor: PURPLE,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 10,
    paddingHorizontal: 6,
    paddingVertical: 6,
  },
  toolBtn: {
    flex: 1,
    minHeight: 40,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 6,
  },
  toolBtnActive: {
    backgroundColor: "rgba(255,255,255,0.18)",
  },
  toolBtnText: {
    marginTop: 2,
    color: "#EDE7FF",
    fontSize: 11,
    fontFamily: FONT_MEDIUM,
  },
  toolBtnTextActive: {
    color: "#FFFFFF",
    fontWeight: "700",
  },
  scrollArea: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 8,
  },
  editorWrap: {
    minHeight: 200,
    borderRadius: 10,
    backgroundColor: "#FFFFFF",
    padding: 10,
    marginBottom: 10,
  },
  textInput: {
    minHeight: 180,
    fontSize: 16,
    lineHeight: 22,
    color: "#111",
    fontFamily: FONT_REGULAR,
  },
  panelWrap: {
    marginBottom: 10,
  },
  actionGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
  },
  actionCard: {
    width: "48.5%",
    minHeight: 88,
    borderRadius: 12,
    backgroundColor: PURPLE,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 10,
    paddingVertical: 12,
    marginBottom: 10,
    shadowColor: "#000",
    shadowOpacity: 0.18,
    shadowRadius: 3,
    shadowOffset: { width: 0, height: 3 },
    elevation: 4,
  },
  actionCardText: {
    marginTop: 8,
    color: "#FFFFFF",
    textAlign: "center",
    fontSize: 13,
    lineHeight: 16,
    fontFamily: FONT_MEDIUM,
    fontWeight: "700",
  },
  recordButton: {
    minHeight: 52,
    borderRadius: 12,
    backgroundColor: PURPLE,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 14,
    marginBottom: 8,
  },
  recordButtonActive: {
    backgroundColor: "#B9460B",
  },
  recordButtonText: {
    marginLeft: 8,
    color: "#FFFFFF",
    fontSize: 15,
    fontFamily: FONT_MEDIUM,
    fontWeight: "700",
  },
  recordStatus: {
    textAlign: "center",
    color: "#333",
    fontSize: 13,
    lineHeight: 18,
    fontFamily: FONT_REGULAR,
    marginBottom: 10,
  },
  secondaryAction: {
    minHeight: 42,
    borderRadius: 10,
    backgroundColor: "#7B60DA",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },
  secondaryActionText: {
    marginLeft: 8,
    color: "#FFFFFF",
    fontSize: 14,
    fontFamily: FONT_MEDIUM,
    fontWeight: "700",
  },
  locationBtn: {
    height: 42,
    borderRadius: 10,
    backgroundColor: PURPLE,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 8,
    shadowColor: "#000",
    shadowOpacity: 0.18,
    shadowRadius: 3,
    shadowOffset: { width: 0, height: 3 },
    elevation: 4,
  },
  locationBtnText: {
    marginLeft: 8,
    color: "#FFFFFF",
    fontSize: 15,
    fontFamily: FONT_MEDIUM,
    fontWeight: "700",
  },
  locationStatus: {
    textAlign: "center",
    fontSize: 12,
    lineHeight: 16,
    color: "#333",
    fontFamily: FONT_REGULAR,
    marginBottom: 10,
  },
  evidenceSection: {
    borderRadius: 12,
    backgroundColor: "rgba(255,255,255,0.55)",
    padding: 10,
  },
  evidenceTitle: {
    fontSize: 15,
    color: "#1B1B1B",
    fontFamily: FONT_MEDIUM,
    fontWeight: "700",
    marginBottom: 8,
  },
  noEvidenceText: {
    fontSize: 13,
    color: "#444",
    fontFamily: FONT_REGULAR,
  },
  evidenceItem: {
    minHeight: 58,
    borderRadius: 10,
    backgroundColor: "#FFFFFF",
    paddingHorizontal: 8,
    paddingVertical: 8,
    marginBottom: 8,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  evidenceLeft: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    marginRight: 8,
  },
  thumb: {
    width: 42,
    height: 42,
    borderRadius: 8,
    backgroundColor: "#EEE",
    marginRight: 8,
  },
  fileIconBox: {
    width: 42,
    height: 42,
    borderRadius: 8,
    backgroundColor: "#F2ECFF",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 8,
  },
  evidenceMeta: {
    flex: 1,
  },
  evidenceName: {
    fontSize: 13,
    color: "#111",
    fontFamily: FONT_MEDIUM,
    fontWeight: "700",
  },
  evidenceInfo: {
    marginTop: 2,
    fontSize: 11,
    color: "#555",
    fontFamily: FONT_REGULAR,
  },
  removeBtn: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: "#B9460B",
    alignItems: "center",
    justifyContent: "center",
  },
  loadingRow: {
    height: 34,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },
  loadingText: {
    marginLeft: 8,
    fontSize: 13,
    color: "#333",
    fontFamily: FONT_REGULAR,
  },
  bottomButtons: {
    marginBottom: 10,
    marginTop: 10,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  prevBtn: {
    minWidth: 104,
    height: 42,
    borderRadius: 10,
    backgroundColor: PURPLE,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOpacity: 0.2,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 4 },
    elevation: 5,
  },
  prevBtnText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontFamily: FONT_MEDIUM,
    fontWeight: "700",
  },
  submitBtn: {
    minWidth: 104,
    height: 42,
    borderRadius: 10,
    backgroundColor: "#B9460B",
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOpacity: 0.2,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 4 },
    elevation: 5,
  },
  submitBtnText: {
    color: "#000000",
    fontSize: 16,
    fontFamily: FONT_MEDIUM,
    fontWeight: "700",
  },
  bottomNav: {
    height: 54,
    paddingHorizontal: 18,
    paddingBottom: 8,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
});