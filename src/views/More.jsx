import React, { useState, useEffect } from 'react';
import { StyleSheet, View, Text, SafeAreaView, ScrollView, TouchableOpacity, Image, FlatList, Linking, Alert } from 'react-native';
import Icon, { Icons } from '../components/Icons';
import * as colors from '../assets/css/Colors';
import { regular, bold, img_url, login_entry_img, wallet_imge, customer_get_profile, delete_account_request, api_url } from '../config/Constants';
import DropShadow from "react-native-drop-shadow";
import { useNavigation, CommonActions } from '@react-navigation/native';
import { connect } from 'react-redux';
import Dialog from "react-native-dialog";
import AsyncStorage from '@react-native-async-storage/async-storage';
import { StatusBar } from '../components/StatusBar';
import * as Animatable from 'react-native-animatable';
import axios from 'axios';
import ReactNativeHapticFeedback from 'react-native-haptic-feedback';
import NetInfo from "@react-native-community/netinfo";


const More = (props) => {

  const navigation = useNavigation();
  const [visible, setVisible] = useState(false);
  const [visibles, setVisibles] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [wallet_amount, setWalletAmount] = useState(0);
  const [loading, setLoading] = useState('false');

  const next = async (name) => {
    if (name == "Login to see your other features" && global.id == 0) {
      navigation.navigate("CheckPhone")
    } if (name == 'Notifications') {
      navigation.navigate("Notifications")
    } else if (name == 'Address Book') {
      navigation.navigate("AddressList", { from: 'more' })
    } else if (name == 'FAQ Categories') {
      navigation.navigate("FaqCategories")
    } else if (name == 'Privacy Policies') {
      navigation.navigate("PrivacyPolicies")
    } else if (name == 'Terms and Conditions') {
      navigation.navigate("TermsAndCondition")
    }  else if (name == 'Blog') {
      navigation.navigate("Blog")
    } else if (name == 'Logout') {
      showDialog();
    } else if (name == 'Delete Account') {
      handleDelete();
    }
  }

  const showDialog = () => {
    setVisible(true);
  };

  const handleCancel = () => {
    setVisible(false);
  };

  const handleLogout = async () => {
    setVisible(false);
    navigate();
  };
  const showDialogs = () => {
    setVisibles(true);
  };

  const handleCancels = () => {
    setVisibles(false);
  };

  const navigate = async () => {
    await AsyncStorage.clear();
    global.online_status = 0,
      await AsyncStorage.setItem('hasSeenNotice', 'true');
    navigation.dispatch(
      CommonActions.reset({
        index: 0,
        routes: [{ name: "Splash" }],
      })
    );
  }

  useEffect(() => {
    const checkConnection = () => {
      NetInfo.fetch().then((state) => {
        if (!state.isConnected) {
          navigation.navigate("NoInternet");
        }
      });
    };

    // Call the function immediately
    checkConnection();

    // Set up interval to call it every 10 seconds
    const interval = setInterval(checkConnection, 10000); // 10 seconds

    // Cleanup on unmount
    return () => clearInterval(interval);
  }, []);
  const handlePress = (title, next) => {
    ReactNativeHapticFeedback.trigger('impactHeavy', {
      enableVibrateFallback: true,
      ignoreAndroidSystemSettings: false,
    });
    next(title);
  };
  const handleDelete = () => {
    Alert.alert(
      "Delete Account",
      "Are you sure you want to delete your account? This action cannot be undone.",
      [
        { text: "Cancel", style: "cancel" },
        { text: "Delete", onPress: () => call_delete_account_api() },
      ]
    );
  };

  const call_delete_account_api = () => {
    console.log(api_url + delete_account_request)
    console.log({ customer_id: global.id, phone_with_code: global.phone_with_code })
    if (global.mode == 'DEMO') {
      alert("sorry you can't delete your account in demo mode");
      return;
    }

    setLoading(true);
    axios({
      method: 'post',
      url: api_url + delete_account_request,
      data: { customer_id: global.id, phone_with_code: global.phone_with_code }
    })
      .then(async response => {
        AsyncStorage.clear();
        navigate();
      })
      .catch(error => {
        setLoading(false);
        alert("sorry something went wrong")
      });
  }


  const DATA = [
    {
      id: 1,
      title: 'Notifications',
      icon: 'notifications-outline'
    },
    {
      id: 3,
      title: 'Address Book',
      icon: 'location-outline'
    },
    {
      id: 4,
      title: 'FAQ Categories',
      icon: 'help-circle-outline'
    },
    {
      id: 5,
      title: 'Privacy Policies',
      icon: 'finger-print-outline'
    },
    {
      id: 6,
      title: 'Terms and Conditions',
      icon: 'help-circle-outline'
    },
    {
      id: 7,
      title: 'Blog',
      icon: 'attach'
    },

    {
      id: 8,
      title: 'Logout',
      icon: 'log-out-outline'
    },


  ];


  {/* {
      id:8,
      title: 'Delete Account',
      icon:'trash-outline'
    },*/}

    
  const groupedData = [
    { id: 'group1', items: DATA.slice(0, 6) },
    { id: 'group2', items: DATA.slice(6) },
  ];
  const profile = () => {
    navigation.navigate("Profile")
  }

  const open = () => {
    setShowModal(false)
    setTimeout(() => {
      Alert.alert('Alert', 'Works fine');
    }, 510);
  }

  const Login_DATA = [
    {
      id: 1,
      title: "Login to see your other features",
      Icon: 'walk-outline'
    }
  ]

  const navigate_login = () => {
    navigation.navigate("CheckPhone")
  }

  const view_profile = async () => {
    setLoading(true);
    await axios({
      method: 'post',
      url: api_url + customer_get_profile,
      data: { id: global.id }
    })
      .then(async response => {
        setLoading(false);
        setWalletAmount(response.data.result.wallet);
      })
      .catch(error => {
        setLoading(false);
        alert('Sorry something went wrong')
      });
  }

  const add_wallet = async (number) => {
    let phoneNumber = '';
    if (Platform.OS === 'android') {
      phoneNumber = `tel:${number}`;
    } else {
      phoneNumber = `telprompt:${number}`;
    }
    await Linking.openURL(phoneNumber);
  }

  const renderGroupedItem = ({ item }) => (
    <DropShadow
      style={{
        shadowColor: "#000",
        shadowOffset: {
          width: 0,
          height: 2, // Slight vertical offset for a natural shadow
        },
        shadowOpacity: 0.1,
        shadowRadius: 5,
      }}
    >
      <Dialog.Container contentStyle={{ backgroundColor: colors.theme_bg_three }} visible={visible}>
        <Dialog.Title style={{ fontFamily: bold, color: colors.theme_fg_two, fontSize: 18 }}>Confirm Logout</Dialog.Title>
        <Dialog.Description style={{ fontFamily: regular, color: colors.theme_fg_two, fontSize: 16 }}>
          Do you want to logout?
        </Dialog.Description>
        <Dialog.Button style={{ color: colors.theme_fg_two, fontSize: 14 }} label="Yes" onPress={handleLogout} />
        <Dialog.Button style={{ color: colors.theme_fg_two, fontSize: 14 }} label="No" onPress={handleCancel} />
      </Dialog.Container>
      {/* <Dialog.Container contentStyle={{backgroundColor: colors.theme_bg_three}} visible={visibles}>
        <Dialog.Title style={{fontFamily: bold, color: colors.theme_fg_two, fontSize: 18}}>Confirm Delete</Dialog.Title>
        <Dialog.Description style={{fontFamily: regular, color: colors.theme_fg_two, fontSize: 16}}>
          Do you want to Delete?
        </Dialog.Description>
        <Dialog.Button style={{color: colors.theme_fg_two, fontSize: 14}} label="Yes" onPress={handleDelete} />
        <Dialog.Button style={{color: colors.theme_fg_two, fontSize: 14}} label="No" onPress={handleCancels} />
      </Dialog.Container> */}
      <View style={{ marginBottom: 20, backgroundColor: colors.theme_bg_three, borderRadius: 10, padding: 10 }}>
        {item.items.map(subItem => (
          <TouchableOpacity
            key={subItem.id}
            onPress={() => handlePress(subItem.title, next.bind(this))}
            style={{
              flexDirection: 'row',
              borderColor: colors.light_grey,
              paddingVertical: 15,
            }}
          >
            <View style={{ width: '10%', justifyContent: 'center', alignItems: 'flex-start' }}>
              <Icon
                type={Icons.Ionicons}
                name={subItem.icon}
                color={colors.grey}
                style={{ fontSize: 20, color: item.id === 'group2' ? 'red' : colors.theme_fg_two, }}
              />
            </View>
            <View style={{ width: '85%', justifyContent: 'center', alignItems: 'flex-start' }}>
              <Text
                style={{
                  fontFamily: regular,
                  fontSize: 16,
                  color: item.id === 'group2' ? 'red' : colors.theme_fg_two,
                }}
              >
                {subItem.title}
              </Text>
            </View>
            <View style={{ width: '5%', justifyContent: 'center', alignItems: 'flex-end' }}>
              <Icon
                type={Icons.Ionicons}
                name="chevron-forward-outline"
                color={colors.grey}
                style={{ fontSize: 15, }}
              />
            </View>
          </TouchableOpacity>
        ))}
      </View>
    </DropShadow>
  );




  return (
    <View>
      <StatusBar />
      <Animatable.View
        animation="zoomIn" // Animation effect
        duration={500} // Duration of the animation
      >
        {global.id == 0 ?
          <TouchableOpacity onPress={navigate_login} style={styles.null_container}>
            <Image source={login_entry_img} style={{ height: '40%', width: '60%' }} />
            <View style={{ margin: 10 }} />
            <Text style={{ fontFamily: regular, fontSize: 16, color: colors.theme_bg_two }}>Click to Login</Text>
          </TouchableOpacity>
          :
          <SafeAreaView style={styles.container}>
            <ScrollView showsVerticalScrollIndicator={false} style={{ padding: 5 }}>
              <View style={{ margin: 5 }} />
              <View style={styles.header}>
                <View style={{ width: '100%', justifyContent: 'center', alignItems: 'flex-start' }}>
                  <Text style={{ color: colors.theme_fg_two, fontFamily: bold, fontSize: 20 }}>Settings</Text>
                </View>
              </View>
              <View style={{ margin: 10 }} />
              <View style={{ flexDirection: "row", width: '100%', alignItems: 'center', justifyContent: 'center' }}>
                <TouchableOpacity activeOpacity={1} onPress={profile} style={{ width: '100%' }}>
                  <DropShadow
                    style={{
                      margin: 10,
                      shadowColor: "#000",
                      shadowOffset: {
                        width: 0,
                        height: 0,
                      },
                      shadowOpacity: 0.1,
                      shadowRadius: 5,
                    }}
                  >
                    <View style={{ borderRadius: 10, backgroundColor: colors.theme_fg_three }}>
                      <View style={{ height: 80, marginLeft: 5, marginRight: 5, backgroundColor: colors.theme_bg_three }}>

                        <View style={{ flexDirection: 'row', paddingTop: 15, paddingBottom: 15, }}>
                          <View style={{ width: '25%', justifyContent: 'center', alignItems: 'center' }}>
                            <Image style={{ height: 60, width: 60, borderRadius: 50 }} source={{ uri: img_url + props.profile_picture }} />
                          </View>
                          <View style={{ width: '70%', justifyContent: 'center', alignItems: 'flex-start' }}>
                            <Text style={{ fontFamily: bold, fontSize: 18, color: colors.theme_fg_two }}>{global.customer_name}</Text>
                            <View style={{ margin: 2 }} />
                            <Text style={{ fontFamily: regular, fontSize: 12, color: colors.grey }}>Edit Profile</Text>
                          </View>
                        </View>
                      </View>
                    </View>
                  </DropShadow>
                </TouchableOpacity>
              </View>
              <FlatList
                data={groupedData}
                renderItem={renderGroupedItem}
                keyExtractor={item => item.id}
                contentContainerStyle={{ padding: 10 }}
              />
            </ScrollView>
          </SafeAreaView>
        }
      </Animatable.View>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.theme_bg_three,
    height: "100%"
  },
  header: {
    flex: 1,
    justifyContent: 'flex-start',
    alignItems: 'center',
    flexDirection: 'row',
    shadowColor: '#ccc',
  },
  null_container: {
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.theme_bg_three,
  },
});
function mapStateToProps(state) {
  return {
    profile_picture: state.current_location.profile_picture,

  };
}

export default connect(mapStateToProps, null)(More);
