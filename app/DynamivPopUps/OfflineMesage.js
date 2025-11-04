import { View, Text, TouchableOpacity, Image, Modal } from 'react-native';
import technicanImg from "../../assets/SvgImages/technician.png";
const OfflineModal = ({ visible, onClose, message, subtext }) => {
  return (
    <Modal
      visible={visible}
      transparent={true}
      animationType="fade"
      onRequestClose={onClose}
    >
      <View className="flex-1 bg-black/50 justify-center items-center px-6">
        <View className="bg-white rounded-2xl p-6 w-full max-w-sm items-center">
          {/* Offline Doll Image */}
          <Image
           source={technicanImg}
           
            className="w-12 h-12 mb-4"
            resizeMode="contain"
          />
          
          {/* Message */}
          <Text className="text-gray-800 text-xl font-semibold text-center mb-2">
            {message}
          </Text>
          
          {/* Subtext */}
          <Text className="text-gray-500 text-sm text-center mb-6">
            {subtext}
          </Text>
          
          {/* Close Button */}
          <TouchableOpacity
            onPress={onClose}
            className="bg-blue-500 w-full py-3 rounded-lg active:bg-blue-600"
          >
            <Text className="text-white text-center font-semibold text-base">
              Close
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
};

export default OfflineModal;










