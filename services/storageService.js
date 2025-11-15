import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { storage } from "@/lib/firebase/config";

export const uploadFile = async (file, path) => {
  try {
    const storageRef = ref(storage, path);
    await uploadBytes(storageRef, file);
    const downloadURL = await getDownloadURL(storageRef);
    return downloadURL;
  } catch (error) {
    throw error;
  }
};

export const uploadOrderDocument = async (file, orderId, documentType) => {
  try {
    const timestamp = Date.now();
    const fileName = `${orderId}/${documentType}_${timestamp}_${file.name}`;
    const path = `orders/${fileName}`;
    return await uploadFile(file, path);
  } catch (error) {
    throw error;
  }
};

