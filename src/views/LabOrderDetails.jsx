import React, { useState, useEffect } from 'react';
import { StyleSheet, View, Text, SafeAreaView, ScrollView, TouchableOpacity, Image, Linking, PermissionsAndroid, Platform, Alert, Modal, ActivityIndicator } from 'react-native';
import * as colors from '../assets/css/Colors';
import { bold, regular, api_url, customer_lab_order_details, img_url, call, customer_lab_invoice } from '../config/Constants';
import { useNavigation, useRoute } from '@react-navigation/native';
import axios from 'axios';
import Loader from '../components/Loader';
import Moment from 'moment';
import { StatusBar } from '../components/StatusBar';
import ContentLoader from "react-native-easy-content-loader";
import * as Animatable from 'react-native-animatable';
import RNFS from 'react-native-fs';
import RNFetchBlob from 'rn-fetch-blob';


const LabOrderDetails = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const [loading, setLoading] = useState(false);
  const [order_details, setOrderDetails] = useState('');
  const [item_list, setItemList] = useState([]);
  const [order_id, setOrderId] = useState(route.params.order_id);
  const [gender, setGender] = useState('');
  const [downloadModalVisible, setDownloadModalVisible] = useState(false);
  const [downloadPath, setDownloadPath] = useState('');
  const [downloadingModalVisible, setDownloadingModalVisible] = useState(false);


  useEffect(() => {
    get_order_details();
  }, []);

  const get_order_details = async () => {
    setLoading(true);
    await axios({
      method: 'post',
      url: api_url + customer_lab_order_details,
      data: { order_id: order_id }
    })
      .then(async response => {
        setLoading(false);
        setOrderDetails(response.data.result);
        console.log(response.data.result)
        check_gender(response.data.result.patient_gender);
        setItemList(response.data.result.item_list);
      })
      .catch(async error => {
        setLoading(false);
        alert('Sorry something went wrong')
      });
  }

  const check_gender = (gender_id) => {
    if (gender_id == 1) {
      setGender('Male');
    } else if (gender_id == 2) {
      setGender('Female');
    } else if (gender_id == 3) {
      setGender('Others')
    }
  }

  const contact = async (number) => {
    let phoneNumber = '';
    if (Platform.OS === 'android') {
      phoneNumber = await `tel:${number}`;
    } else {
      phoneNumber = await `telprompt:${number}`;
    }
    await Linking.openURL(phoneNumber);
  }



  const checkPermission = async (order_details) => {
    if (Platform.OS === 'ios') {
      downloadImage(order_details);
    } else {
      try {
        const granted = await PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.WRITE_EXTERNAL_STORAGE,
          {
            title: 'Storage Permission Required',
            message: 'App needs access to your storage to download Photos',
            buttonNeutral: 'Ask Me Later',
            buttonNegative: 'Cancel',
            buttonPositive: 'OK',
          }
        );
        if ('granted' === PermissionsAndroid.RESULTS.GRANTED) {
          // Once user grant the permission start downloading
          console.log('Storage Permission Granted.');
          downloadImage(order_details);
        } else {
          // If permission denied then show alert
          console.log(PermissionsAndroid.RESULTS.GRANTED == 'granted')
          alert('Storage Permission Not Granted');
        }
      } catch (err) {
        // To handle permission related exception
        console.warn(err);
      }
    }
  };

  const downloadImage = async (order_details) => {
    console.log("Downloading Image for Order ID:", order_details)
    try {
      if (!img_url || !order_details?.reports) {
        console.warn("Image URL or report path is missing", img_url, order_details?.reports);
        alert("No Report Available", "Lab report is not available for download yet.");
        return;
      }
      console.log("🧪 Testing URL:", imageURL); // <- Copy this and check in browser


      const fileExt = getExtension(order_details.reports) || 'jpg';
      const fileName = `Lab_Report_${Date.now()}.${fileExt}`;
      const downloadPath = `${RNFS.DownloadDirectoryPath}/${fileName}`;
      const imageURL = `${img_url.replace(/\/$/, '')}/${order_details.reports.replace(/^\//, '')}`;

      console.log("Downloading Image From:", imageURL);
      console.log("Saving to:", downloadPath);

      const response = await RNFS.downloadFile({
        fromUrl: imageURL,
        toFile: downloadPath,
        background: true,
      }).promise;

      if (response.statusCode === 200) {
        Alert.alert("Download Complete", `Image saved to: ${downloadPath}`);
        // openImage(downloadPath);
      } else {
        throw new Error(`Download failed with status: ${response.statusCode}`);
      }
    } catch (error) {
      console.error("Download Error:", error);
      Alert.alert("Download Failed", "Please try again.");
    }
  };

  // **Force open only in Image Viewer**
  const openImage = (filePath) => {
    try {
      RNFetchBlob.android.actionViewIntent(filePath, "image/*");
    } catch (error) {
      console.error("Error opening image:", error);
      Alert.alert("Error opening the image.");
    }
  };

  // Helper to get file extension
  const getExtension = (filename) => {
    return filename?.split('.').pop();
  };



  const downloadFile = async (pdfUrl, fileName) => {
    try {
      if (Platform.OS === 'android') {
        const granted = await PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.WRITE_EXTERNAL_STORAGE,
          {
            title: 'Storage Permission Required',
            message: 'App needs access to your storage to download the PDF file',
            buttonNeutral: 'Ask Me Later',
            buttonNegative: 'Cancel',
            buttonPositive: 'OK',
          }
        );
        console.log("Permission Status:", granted);
      }

      const localFile = `${RNFS.DownloadDirectoryPath}/${fileName}`;
      console.log("Local File Path:", localFile);

      let finalFilePath = localFile;
      if (await RNFS.exists(localFile)) {
        console.log("File already exists. Creating new name...");
        const timestamp = new Date().getTime();
        const fileExt = fileName.split('.').pop();
        const fileNameWithoutExt = fileName.replace(/\.[^/.]+$/, "");
        finalFilePath = `${RNFS.DownloadDirectoryPath}/${fileNameWithoutExt}_${timestamp}.${fileExt}`;
      }
      setDownloadingModalVisible(true);
      console.log("Downloading Modal: OPENED");

      let lastProgressUpdate = 0;
      const download = RNFS.downloadFile({
        fromUrl: pdfUrl,
        toFile: finalFilePath,
        progress: res => {
          const percent = (res.bytesWritten / res.contentLength) * 100;
          if (Math.abs(percent - lastProgressUpdate) > 5 || percent === 100) {
            console.log("Bytes Written:", res.bytesWritten);
            console.log("Total Bytes:", res.contentLength);
            console.log(`Progress: ${percent.toFixed(0)}%`);
            lastProgressUpdate = percent;
          }
        },
        progressDivider: 1,
      });

      const result = await download.promise;
      console.log("Download Result:", result);

      if (result.statusCode === 200) {
        const fileInfo = await RNFS.stat(finalFilePath);
        console.log("File Info:", fileInfo);

        if (fileInfo.size > 0) {
          console.log("✅ File Downloaded Successfully!");
          setDownloadPath(finalFilePath);
          setDownloadingModalVisible(false);
          setDownloadModalVisible(true);
        } else {
          console.log("❌ Empty file detected. Removing...");
          await RNFS.unlink(finalFilePath);
          throw new Error('Downloaded file is empty');
        }
      } else {
        throw new Error(`HTTP Status: ${result.statusCode}`);
      }

    } catch (error) {
      console.error('❌ Download error:', error);
      Alert.alert(
        'Download Failed',
        error.message || 'Could not download the file',
        [
          { text: 'OK', onPress: () => console.log('User pressed OK after error') },
          { text: 'Retry', onPress: () => downloadFile(pdfUrl, fileName) }
        ]
      );
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <Loader visible={loading} />
      <StatusBar />
      <ScrollView showsVerticalScrollIndicator={false}>
        <Animatable.View
          animation="zoomIn" // Animation effect
          duration={500} // Duration of the animation
        >
          <ContentLoader
            avatar
            aShape='square'
            aSize={20}
            pRows={2}
            pHeight={[8, 8, 20]}
            pWidth={['90%', 70, 100]}
            listSize={5}
            loading={loading}>
            <View style={{ width: '100%', borderWidth: 1, borderColor: colors.theme_fg_three, backgroundColor: colors.theme_fg_three, padding: 15, }}>
              <View style={{ flexDirection: 'row' }}>
                <View style={{ width: '20%', alignItems: 'flex-start', justifyContent: 'center' }}>
                  <View style={{ height: 50, width: 50 }} >
                    <Image style={{ height: undefined, width: undefined, flex: 1 }} source={{ uri: img_url + order_details.lab_image }} />
                  </View>
                </View>
                <View style={{ width: '70%', alignItems: 'flex-start', justifyContent: 'center' }}>
                  <Text style={{ fontFamily: bold, fontSize: 14, color: colors.theme_fg_two }}>{order_details.lab_name}</Text>
                  <View style={{ margin: 2 }} />
                  <Text style={{ fontFamily: regular, fontSize: 12, color: colors.grey }}>{order_details.lab_address}</Text>
                  <View style={{ margin: 2 }} />
                  {order_details.booking_type == 1 ?
                    <Text style={{ fontFamily: bold, fontSize: 14, color: colors.theme_fg }}>Collect From Home</Text>
                    :
                    <Text style={{ fontFamily: bold, fontSize: 14, color: colors.theme_fg }}>Direct Appointment</Text>
                  }

                </View>
                <TouchableOpacity onPress={contact.bind(this, order_details.lab_phone_number)} style={{ width: '10%', alignItems: 'flex-end', justifyContent: 'center' }}>
                  <View style={{ height: 30, width: 30 }} >
                    <Image style={{ height: undefined, width: undefined, flex: 1 }} source={call} />
                  </View>
                </TouchableOpacity>
              </View>
            </View>
            <View style={{ margin: 2 }} />
            <View style={{ borderBottomWidth: 1, borderColor: colors.light_grey }} />
            <View style={{ width: '100%', borderWidth: 1, borderColor: colors.theme_fg_three, backgroundColor: colors.theme_fg_three, padding: 5, }}>
              <View style={{ flexDirection: 'row' }}>
                <View style={{ width: '90%', alignItems: 'flex-start', justifyContent: 'center' }}>
                  <Text style={{ fontFamily: bold, fontSize: 15, color: colors.theme_fg_two }}>Patient Details</Text>
                  <View style={{ margin: 5 }} />
                  <View style={{ width: '80%', alignItems: 'flex-start', justifyContent: 'center', padding: 10, }}>
                    <Text style={{ color: colors.theme_fg_two, fontFamily: bold, fontSize: 16 }}>{order_details.patient_name}</Text>
                    <View style={{ margin: 2 }} />
                    <Text style={{ color: colors.grey, fontFamily: regular, fontSize: 12 }}>{Moment(order_details.patient_dob).format('MMM DD, YYYY')} ,{gender}</Text>
                    <View style={{ margin: 2 }} />
                    <Text style={{ color: colors.grey, fontFamily: regular, fontSize: 12 }}>{order_details.address}</Text>
                  </View>
                </View>
              </View>
            </View>
            <View style={{ flexDirection: "row", justifyContent: "space-between", paddingHorizontal: 20 }}>

              {order_details?.reports && (
                <TouchableOpacity
                  onPress={() => checkPermission(order_details)}
                  style={{ flex: 1, padding: 10, backgroundColor: colors.theme_bg, borderRadius: 6, marginRight: 8 }}
                >
                  <Text style={{ color: '#fff', textAlign: 'center', fontFamily: bold, fontSize: 12 }}>
                    Download Report
                  </Text>
                </TouchableOpacity>
              )}
              {order_details.status == "Completed" && (
                <TouchableOpacity onPress={() => {
                  const pdfUrl = `${api_url}${customer_lab_invoice}/${order_id}`;
                  const fileName = `lab_invoice_${order_id}.pdf`;
                  downloadFile(pdfUrl, fileName);
                }}
                  style={{ flex: 1, padding: 10, backgroundColor: colors.theme_bg, borderRadius: 6, marginLeft: 8 }}
                >
                  <Text style={{ color: "#fff", textAlign: "center", fontFamily: bold, fontSize: 12 }}>
                    Download Invoice
                  </Text>
                </TouchableOpacity>
              )}
            </View>






            <View style={{ margin: 2 }} />
            <View style={{ width: '100%', borderWidth: 1, borderColor: colors.theme_fg_three, backgroundColor: colors.theme_fg_three, padding: 5, }}>
              <Text style={{ fontFamily: bold, fontSize: 15, color: colors.theme_fg_two }}>Package Details</Text>
              <View style={{ margin: 5 }} />
              {item_list.map((row, index) => (
                <View style={{ backgroundColor: colors.theme_fg_three }}>
                  <View style={{ width: '100%', flexDirection: 'row', padding: 10, }}>
                    <View style={{ width: '20%', flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-start' }}>
                      <View style={{ height: 50, width: 50, borderRadius: 10 }} >
                        <Image style={{ height: undefined, width: undefined, flex: 1, borderRadius: 10 }} source={{ uri: img_url + row.package_image }} />
                      </View>
                    </View>
                    <View style={{ width: '60%', alignItems: 'flex-start', justifyContent: 'center' }}>
                      <Text style={{ color: colors.theme_fg, fontFamily: bold, fontSize: 16 }}>{row.item_name}</Text>
                      <View style={{ margin: 2 }} />
                      <Text style={{ color: colors.grey, fontFamily: regular, fontSize: 12 }}>{row.short_description}</Text>
                    </View>
                    <View style={{ width: '20%', alignItems: 'flex-end', justifyContent: 'center' }}>
                      <Text style={{ color: colors.theme_fg, fontFamily: bold, fontSize: 18 }}>{global.currency}{row.price}</Text>
                    </View>
                  </View>
                </View>
              ))}
            </View>
            <View style={{ margin: 2 }} />
            <View style={{ borderWidth: 1, borderColor: colors.theme_fg_three, backgroundColor: colors.theme_fg_three, padding: 5, }}>
              <Text style={{ fontSize: 14, color: colors.theme_fg_two, fontFamily: bold }}>Order Summary</Text>
              <View style={{ margin: 5 }} />
              <View style={{ width: '100%', flexDirection: 'row', paddingLeft: 10, }}>
                <View style={{ width: '80%', alignItems: 'flex-start', justifyContent: 'center' }}>
                  <Text style={{ fontSize: 13, color: colors.grey, fontFamily: regular }}>Sub Total</Text>
                </View>
                <View style={{ width: '20%', alignItems: 'flex-start', justifyContent: 'center' }}>
                  <Text style={{ fontSize: 13, color: colors.grey, fontFamily: regular }}>{global.currency}{order_details.sub_total}</Text>
                </View>
              </View>
              <View style={{ margin: 5 }} />
              <View style={{ width: '100%', flexDirection: 'row', paddingLeft: 10, }}>
                <View style={{ width: '80%', alignItems: 'flex-start', justifyContent: 'center' }}>
                  <Text style={{ fontSize: 13, color: colors.grey, fontFamily: regular }}>Tax</Text>
                </View>
                <View style={{ width: '20%', alignItems: 'flex-start', justifyContent: 'center' }}>
                  <Text style={{ fontSize: 13, color: colors.grey, fontFamily: regular }}>{global.currency}{order_details.tax}</Text>
                </View>
              </View>
              <View style={{ margin: 5 }} />
              <View style={{ width: '100%', flexDirection: 'row', paddingLeft: 10, }}>
                <View style={{ width: '80%', alignItems: 'flex-start', justifyContent: 'center' }}>
                  <Text style={{ fontSize: 13, color: colors.grey, fontFamily: regular }}>Discount</Text>
                </View>
                <View style={{ width: '20%', alignItems: 'flex-start', justifyContent: 'center' }}>
                  <Text style={{ fontSize: 13, color: colors.grey, fontFamily: regular }}>{global.currency}{order_details.discount}</Text>
                </View>
              </View>
            </View>
            <View style={{ width: '100%', flexDirection: 'row', backgroundColor: colors.light_blue, padding: 20 }}>
              <View style={{ width: '80%', alignItems: 'flex-start', justifyContent: 'center' }}>
                <Text style={{ fontSize: 14, color: colors.theme_fg_two, fontFamily: bold }}>Grand Total</Text>
              </View>
              <View style={{ width: '20%', alignItems: 'flex-start', justifyContent: 'center' }}>
                <Text style={{ fontSize: 14, color: colors.theme_fg_two, fontFamily: bold }}>{global.currency}{order_details.total}</Text>
              </View>
            </View>
          </ContentLoader>
        </Animatable.View>
      </ScrollView>
      {order_details.special_instruction &&
        <View style={{ width: '100%', flexDirection: 'row', backgroundColor: colors.theme_fg_three, paddingLeft: 15, paddingTop: 20, paddingBottom: 20, }}>
          <View style={{ width: '40%', alignItems: 'flex-start', justifyContent: 'center' }}>
            <Text style={{ fontSize: 12, color: colors.theme_fg_two, fontFamily: bold }}>Special Instruction - </Text>
          </View>
          <View style={{ width: '60%', alignItems: 'flex-start', justifyContent: 'center' }}>
            <Text style={{ fontSize: 12, color: colors.theme_fg_two, fontFamily: bold }}>{order_details.special_instruction}</Text>
          </View>
        </View>
      }

      <Modal
        transparent
        visible={downloadModalVisible}
        animationType="fade"
        onRequestClose={() => setDownloadModalVisible(false)}
      >
        <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.4)', justifyContent: 'center', alignItems: 'center' }}>
          <View style={{ width: '80%', backgroundColor: '#fff', borderRadius: 20, padding: 24, shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.25, shadowRadius: 6, elevation: 10 }}>

            <Text style={{ fontSize: 18, fontFamily: bold, color: '#333', marginBottom: 10 }}>Download Complete</Text>

            <Text style={{ fontSize: 14, fontFamily: regular, color: '#666', marginBottom: 20 }}>
              PDF saved to:{"\n"}{downloadPath}
            </Text>

            <TouchableOpacity
              onPress={() => setDownloadModalVisible(false)}
              style={{ backgroundColor: colors.theme_bg, paddingVertical: 12, paddingHorizontal: 32, borderRadius: 10, alignItems: 'center' }}
            >
              <Text style={{ color: '#fff', fontSize: 16, fontFamily: bold }}>OK</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
      <Modal
        transparent
        visible={downloadingModalVisible}
        animationType="fade"
        onRequestClose={() => setDownloadingModalVisible(false)}
      >
        <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.4)', justifyContent: 'center', alignItems: 'center' }}>
          <View style={{ width: '75%', backgroundColor: '#fff', borderRadius: 20, padding: 24, alignItems: 'center', shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.25, shadowRadius: 6, elevation: 10 }}>

            <ActivityIndicator size="large" color={colors.theme_bg} style={{ marginBottom: 16 }} />

            <Text style={{ fontSize: 16, fontFamily: bold, color: '#333', marginBottom: 8 }}>Downloading</Text>

            <Text style={{ fontSize: 14, fontFamily: regular, color: '#666', textAlign: 'center' }}>
              Please wait while we download the PDF...
            </Text>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'flex-start',
    backgroundColor: colors.theme_bg_three
  },
  button: {
    paddingTop: 10,
    paddingBottom: 10,
    borderRadius: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.theme_bg,
    width: '49%',
    borderWidth: 1
  },
  button1: {
    paddingTop: 15,
    paddingBottom: 15,
    borderRadius: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderColor: colors.theme_fg,
    width: '100%',
    borderWidth: 1
  },
});


export default LabOrderDetails;
