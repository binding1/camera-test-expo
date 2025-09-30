import * as ImagePicker from 'expo-image-picker';
import * as MediaLibrary from 'expo-media-library';
import { useEffect, useState } from 'react';
import {
  FlatList,
  Image,
  Modal,
  SafeAreaView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

interface ImagePickerModalProps {
  visible: boolean;
  onClose: () => void;
  onSelect: (uri: string) => void;
}

export default function ImagePickerModal({ visible, onClose, onSelect }: ImagePickerModalProps) {
  const [photos, setPhotos] = useState<MediaLibrary.Asset[]>([]);
  const [hasMediaPermission, setHasMediaPermission] = useState<boolean | null>(null);
  const [hasCameraPermission, setHasCameraPermission] = useState<boolean | null>(null);

  useEffect(() => {
    if (!visible) return;

    (async () => {
      const mediaPerm = await MediaLibrary.requestPermissionsAsync();
      setHasMediaPermission(mediaPerm.status === 'granted');

      const camPerm = await ImagePicker.requestCameraPermissionsAsync();
      setHasCameraPermission(camPerm.status === 'granted');

      if (mediaPerm.status === 'granted') {
        const res = await MediaLibrary.getAssetsAsync({
          first: 30,
          sortBy: [MediaLibrary.SortBy.creationTime],
          mediaType: 'photo',
        });
        setPhotos(res.assets);
      }
    })();
  }, [visible]);

  const takePhoto = async () => {
    if (!hasCameraPermission) return;

    const result = await ImagePicker.launchCameraAsync({
      allowsEditing: true,
      quality: 1,
    });

    if (!result.canceled) {
      setPhotos(prev => [result.assets[0], ...prev]);
      onSelect(result.assets[0].uri);
      onClose(); // close modal after taking photo
    }
  };

  const renderItem = ({ item, index }: { item: MediaLibrary.Asset; index: number }) => {
    if (index === 0 && hasCameraPermission) {
      return (
        <TouchableOpacity style={styles.cameraTile} onPress={takePhoto}>
          <Text style={{ color: '#fff', fontSize: 24 }}>📷</Text>
        </TouchableOpacity>
      );
    }

    return (
      <TouchableOpacity onPress={() => { onSelect(item.uri); onClose(); }}>
        <Image source={{ uri: item.uri }} style={styles.thumbnail} />
      </TouchableOpacity>
    );
  };

  if (hasMediaPermission === null) return null;

  const data = hasCameraPermission ? [{} as MediaLibrary.Asset, ...photos] : photos;

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <SafeAreaView style={styles.modalContainer}>
        <View style={styles.header}>
          <Text style={styles.title}>Select Photo</Text>
          <TouchableOpacity onPress={onClose}>
            <Text style={styles.close}>Close</Text>
          </TouchableOpacity>
        </View>
        <FlatList
          data={data}
          numColumns={3}
          keyExtractor={(item, index) => item.id ?? index.toString()}
          renderItem={renderItem}
        />
      </SafeAreaView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  modalContainer: {
    flex: 1,
    backgroundColor: '#fff',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: 16,
    borderBottomWidth: 1,
    borderColor: '#ccc',
  },
  title: { fontSize: 18, fontWeight: 'bold' },
  close: { fontSize: 16, color: 'blue' },
  thumbnail: {
    width: 120,
    height: 120,
    margin: 2,
  },
  cameraTile: {
    width: 120,
    height: 120,
    margin: 2,
    backgroundColor: '#444',
    justifyContent: 'center',
    alignItems: 'center',
  },
});
