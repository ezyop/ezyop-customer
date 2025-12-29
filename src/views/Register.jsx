import React, { useState, useRef, useEffect } from 'react';
import { StyleSheet, View, SafeAreaView, Text, ScrollView, TouchableOpacity, TextInput, Keyboard, Modal, FlatList } from 'react-native';
import * as colors from '../assets/css/Colors';
import Icon, { Icons } from '../components/Icons';
import { bold, api_url, customer_registration, regular, semibold, customer_terms_and_condition } from '../config/Constants';
import { useNavigation, useRoute, CommonActions } from '@react-navigation/native';
import Loader from '../components/Loader';
import { Picker } from '@react-native-picker/picker';
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { updateProfilePicture } from '../actions/CurrentAddressActions';
import { connect } from 'react-redux';
import { StatusBar } from '../components/StatusBar';
import * as Animatable from 'react-native-animatable';


const Register = (props) => {

  const navigation = useNavigation();
  const route = useRoute();
  const phone_ref = useRef(null);
  const [loading, setLoading] = useState(false);
  const [validation, setValidation] = useState(false);
  const [customer_name, setCustomerName] = useState("");
  const [phone_with_code_value, setPhoneWithCodeValue] = useState(route.params.phone_with_code_value);
  const [phone_number_value, setPhoneNumber] = useState(route.params.phone_number_value);
  const [password, setPassword] = useState("");
  const [email, setEmail] = useState("");
  const [gender, setGender] = useState("");
  const [blood_group, setBloodGroup] = useState("");
  const [weight, setWeight] = useState(0);
  const [age, setAge] = useState(0);
  const [secureTextEntry, setSecureTextEntry] = useState(true);
  const [isChecked, setIsChecked] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [termsData, setTermsData] = useState([]);


  const handleBackButtonClick = () => {
    navigation.goBack()
  }

  const phone_reference = () => {
    setTimeout(() => {
      phone_ref.current.focus();
    }, 200);
  }



  useEffect(() => {
    if (modalVisible) {
      fetchTerms();
    }
  }, [modalVisible]);

  const fetchTerms = async () => {
    setLoading(true);
    try {
      const response = await axios.post(api_url + customer_terms_and_condition, {
        user_type: global.user_type
      });
      setTermsData(response.data.data); // ✅ correct key
    } catch (err) {
      console.log("❌ Error fetching terms:", err);
    } finally {
      setLoading(false);
    }
  };


  const renderItem = ({ item }) => (
    <Animatable.View animation="fadeInUp" duration={400}>
      <View style={{ padding: 10 }}>
        <Text style={{ color: colors.theme_fg_two, fontFamily: bold, fontSize: 18 }}>
          {item.title}
        </Text>
        <View style={{ margin: 5 }} />
        <Text style={{ color: colors.grey, fontFamily: regular, fontSize: 14 }}>
          {item.description}
        </Text>
      </View>
    </Animatable.View>
  );



  const check_validation = async () => {
    const emailRegex = /^[a-zA-Z]+@[a-zA-Z]+\.com$/;
    if (!customer_name || !password || !email || !gender) {
      await setValidation(false);
      alert(t('please_fill_all_the_details'));
      return;
    }
    if (!emailRegex.test(email)) {
      await setValidation(false);
      alert(t('Please Enter Valid Email'));
      return;
    }
    if (!isChecked) {
      alert(t('Please accept to Our Terms & Conditions'));
      return;
    }
    await setValidation(true);
    register();
  };

  const register = async () => {
    console.log(api_url + customer_registration, {
      customer_name: customer_name, phone_with_code: phone_with_code_value, phone_number: phone_number_value, password: password, fcm_token: global.fcm_token, email: email,
      gender: gender, blood_group: blood_group, age: age, weight: weight
    })

    Keyboard.dismiss();
    setLoading(true);
    await axios({
      method: 'post',
      url: api_url + customer_registration,
      data: {
        customer_name: customer_name, phone_with_code: phone_with_code_value, phone_number: phone_number_value, password: password, fcm_token: global.fcm_token, email: email,
        gender: gender, blood_group: blood_group, age: age, weight: weight
      }
    })
      .then(async response => {
        console.log(JSON.stringify(response))
        setLoading(false);
        if (response.data.status == 0) {
          alert(response.data.message)
        } else {
          saveData(response.data)
        }

      })
      .catch(error => {
        setLoading(false);
        alert('Sorry something went wrong')
      });
  }

  const saveData = async (data) => {
    try {
      await AsyncStorage.setItem('id', data.result.id.toString());
      await AsyncStorage.setItem('customer_name', data.result.customer_name.toString());
      await AsyncStorage.setItem('phone_number', data.result.phone_number.toString());
      await AsyncStorage.setItem('phone_with_code', data.result.phone_with_code.toString());
      await AsyncStorage.setItem('email', data.result.email.toString());
      await AsyncStorage.setItem('profile_picture', data.result.profile_picture.toString());

      global.id = await data.result.id.toString();
      global.customer_name = await data.result.customer_name.toString();
      global.phone_number = await data.result.phone_number.toString();
      global.phone_with_code = await data.result.phone_with_code.toString();
      global.email = await data.result.email.toString();
      global.existing = await parseInt(1).toString();
      await props.updateProfilePicture(data.result.profile_picture);

      await navigate();
    } catch (e) {
      alert(e);
    }
  }

  const navigate = async () => {
    navigation.dispatch(
      CommonActions.reset({
        index: 0,
        routes: [{ name: "Home" }],
      })
    );
  }

  const select_gender = (value) => {
    setGender(value)
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar />
      <ScrollView style={{ padding: 20 }} showsVerti
        calScrollIndicator={false} keyboardShouldPersistTaps="always">
        <Loader visible={loading} />
        <TouchableOpacity onPress={handleBackButtonClick}>
          <Icon type={Icons.Feather} name="arrow-left" color={colors.theme_fg_two} style={{ fontSize: 25 }} />
        </TouchableOpacity>
        <View style={{ margin: 20 }} />
        <Text style={{ fontSize: 23, color: colors.theme_fg_two, fontFamily: bold }}>Sign Up</Text>
        <Text style={{ fontSize: 18, color: colors.theme_fg_two, fontFamily: regular }}>Enter your personal information</Text>
        <View style={{ margin: 10 }} />
        <View>
          {/* <Text style={{ fontSize:18, color:colors.theme_fg_two, fontFamily:semibold }}>Customer Name</Text> */}
          <View style={styles.textFieldcontainer}>
            <TextInput
              style={styles.textField}
              placeholder="Enter your name"
              placeholderTextColor={colors.grey}
              underlineColorAndroid="transparent"
              onChangeText={text => setCustomerName(text)}
            />
          </View>
          <View style={{ margin: 5 }} />
          {/* <Text style={{ fontSize:18, color:colors.theme_fg_two, fontFamily:semibold }}>Email</Text> */}
          <View style={styles.phoneFieldcontainer}>
            <TextInput
              style={styles.textField}
              placeholder="Enter your email"
              placeholderTextColor={colors.grey}
              underlineColorAndroid="transparent"
              onChangeText={text => setEmail(text)}
            />
          </View>
          <View style={{ margin: 5 }} />
          {/* <Text style={{ fontSize: 18, color: colors.theme_fg_two, fontFamily: semibold }}>Weight</Text> */}
          <View style={styles.phoneFieldcontainer}>
            <TextInput
              style={styles.textField}
              keyboardType="numeric"
              placeholder="Enter your weight"
              placeholderTextColor={colors.grey}
              underlineColorAndroid="transparent"
              onChangeText={text => setWeight(text)}
            />
          </View>
          <View style={{ margin: 5 }} />
          {/* <Text style={{ fontSize: 18, color: colors.theme_fg_two, fontFamily: semibold }}>Age</Text> */}
          <View style={styles.phoneFieldcontainer}>
            <TextInput
              style={styles.textField}
              keyboardType="numeric"
              placeholder="Enter your Age"
              placeholderTextColor={colors.grey}
              underlineColorAndroid="transparent"
              onChangeText={text => setAge(text)}
            />
          </View>
          <View style={{ margin: 5 }} />
          {/* <Text style={{ fontSize:18, color:colors.theme_fg_two, fontFamily:semibold }}>Blood Group</Text> */}
          <View style={styles.phoneFieldcontainer}>
            <TextInput
              style={styles.textField}
              placeholder="Enter your blood group"
              placeholderTextColor={colors.grey}
              underlineColorAndroid="transparent"
              onChangeText={text => setBloodGroup(text)}
            />
          </View>
          <View style={{ margin: 5 }} />
          {/* <Text style={{ fontSize:18, color:colors.theme_fg_two, fontFamily:semibold }}>Gender</Text> */}
          <View style={styles.phoneFieldcontainer}>
            <Picker
              selectedValue={gender}
              style={styles.textField}
              dropdownIconColor={colors.theme_fg}
              onValueChange={(itemValue, itemIndex) => select_gender(itemValue)}
            >
              <Picker.Item style={{ fontSize: 12, color: colors.theme_fg, fontFamily: regular }} value={0} label="Select your gender" />
              <Picker.Item style={{ fontSize: 12, color: colors.theme_fg, fontFamily: regular }} value={1} label="Male" />
              <Picker.Item style={{ fontSize: 12, color: colors.theme_fg, fontFamily: regular }} value={2} label="Female" />
            </Picker>
          </View>
          <View style={{ margin: 5 }} />
          {/* <Text style={{ fontSize:18, color:colors.theme_fg_two, fontFamily:semibold }}>Password</Text> */}
          <View style={styles.phoneFieldcontainer}>
            <View style={{ width: "90%" }}>

              <TextInput
                style={styles.textField}
                placeholder="Enter your password"
                placeholderTextColor={colors.grey}
                underlineColorAndroid="transparent"
                secureTextEntry={secureTextEntry}
                onChangeText={text => setPassword(text)}
              />

            </View>
            <View style={{ width: "10%" }}>
              <TouchableOpacity onPress={() => setSecureTextEntry(!secureTextEntry)}>
                <Icon
                  type={Icons.MaterialIcons}
                  name={secureTextEntry ? 'visibility-off' : 'visibility'}
                  color={colors.grey}
                  style={{ fontSize: 25, }}
                />
              </TouchableOpacity>

            </View>
          </View>
          <View style={{ margin: 10 }} />
          {/*<View style={{width:"80%", alignSelf:"flex-start"}}>
            <Text style={{color:'grey', fontSize:15, fontFamily:regular}}>Select your Blood Group</Text>
            <Picker
            	selectedValue={blood_group}
                style={{height:50,width:'100%'}}
                onValueChange={(itemValue, itemIndex) => select_blood_group(itemValue)}
            >
            {bl_list}
            </Picker>
          </View>*/}
          <View style={{ flexDirection: "row" }}>

            <TouchableOpacity onPress={() => setIsChecked(!isChecked)} style={{ marginRight: 8 }}>
              <View style={{
                height: 18,
                width: 18,
                borderRadius: 4,
                borderWidth: 1,
                borderColor: colors.theme_fg_two,
                alignItems: 'center',
                justifyContent: 'center',
                backgroundColor: isChecked ? colors.theme_bg : 'transparent',
              }}>
                {isChecked && (
                  <Icon type={Icons.Entypo} name="check" color={colors.theme_bg_three} style={{ fontSize: 15 }} />
                )}
              </View>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => setModalVisible(true)}>

              <Text style={{ fontSize: 14, color: colors.grey, fontFamily: regular, borderBottomColor: colors.grey, borderBottomWidth: 1 }}>By continuing, you
                agree to our {"\n"}Terms & Conditions</Text>
            </TouchableOpacity>

            <View style={{ margin: 20 }} />
          </View>
          <View style={{ marginTop: "10%" }} />
          <TouchableOpacity onPress={check_validation} style={styles.button}>
            <Text style={{ color: colors.theme_fg_three, fontFamily: bold, fontSize: 14 }}>Sign Up</Text>
          </TouchableOpacity>
        </View>
        <View>
          <Modal
            visible={modalVisible}
            animationType="slide"
            transparent={true}
            onRequestClose={() => setModalVisible(false)}
          >
            <View style={styles.modalOverlay}>
              <View style={styles.modalContent}>
                <ScrollView>
                  {loading ? (
                    <Text style={{ textAlign: 'center', marginTop: 20 }}>Loading...</Text>
                  ) : (
                    <FlatList
                      data={termsData}
                      renderItem={renderItem}
                      keyExtractor={item => item.id.toString()}
                    />
                  )}
                </ScrollView>

                <TouchableOpacity
                  style={styles.closeBtn}
                  onPress={() => setModalVisible(false)}
                >
                  <Text style={{ color: "#fff", fontFamily: bold }}>Close</Text>
                </TouchableOpacity>
              </View>
            </View>
          </Modal>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  textFieldcontainer: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 10,
    marginTop: 5,
    marginBottom: 5,


    height: 45

  },
  textFieldIcon: {
    padding: 5
  },
  textField: {
    flex: 1,
    padding: 12,
    borderRadius: 10,
    height: 50,
    backgroundColor: colors.theme_bg_three,
    fontSize: 14,
    color: colors.theme_fg_two,
    fontFamily: regular
  },
  button: {
    paddingTop: 10,
    paddingBottom: 10,
    borderRadius: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.theme_bg
  },
  phoneFieldcontainer: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 10,
    marginTop: 5,
    marginBottom: 5,
    height: 45,
    backgroundColor: colors.theme_bg_three
    ,
    width: "100%",
  },
  flag_style: {
    width: 38,
    height: 24
  },
  country_text: {
    flex: 1,
    padding: 12,
    borderRadius: 10,
    height: 45,
    backgroundColor: colors.theme_bg_three,
    color: colors.theme_fg_two,
    fontSize: 14
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    padding: 20,
  },
  modalContent: {
    backgroundColor: '#fff',
    borderRadius: 10,
    maxHeight: '80%',
    padding: 15,
  },
  closeBtn: {
    marginTop: 15,
    backgroundColor: colors.theme_fg_two,
    padding: 10,
    borderRadius: 8,
    alignItems: 'center'
  }
});

function mapStateToProps(state) {
  return {
    profile_picture: state.current_location.profile_picture,

  };
}

const mapDispatchToProps = (dispatch) => ({
  updateProfilePicture: (data) => dispatch(updateProfilePicture(data)),
});

export default connect(mapStateToProps, mapDispatchToProps)(Register);
