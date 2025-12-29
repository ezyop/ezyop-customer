import React, { useState, useEffect } from 'react';
import { StyleSheet, View, Text, SafeAreaView, ScrollView, TouchableOpacity, FlatList, Platform, Image } from 'react-native';
import Icon, { Icons } from '../components/Icons';
import * as colors from '../assets/css/Colors';
import { regular, bold, address_lottie, customer_get_address, api_url, no_data, semibold } from '../config/Constants';
import LottieView from 'lottie-react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import axios from 'axios';
import Loader from '../components/Loader';
//import RNAndroidLocationEnabler from 'react-native-android-location-enabler';
import { updateAddress } from '../actions/CurrentAddressActions';
import { connect } from 'react-redux';
import { StatusBar } from '../components/StatusBar';
import { color } from 'react-native-elements/dist/helpers';
import ContentLoader from "react-native-easy-content-loader";
import * as Animatable from 'react-native-animatable';
import DropShadow from 'react-native-drop-shadow';

const AddressList = (props) => {

  const navigation = useNavigation();
  const route = useRoute();
  const [loading, setLoading] = useState(false);
  const [address_value, setAddressValue] = useState([]);
  const [count, setCount] = useState('');
  const [from, setFrom] = useState(route.params.from);

  const handleBackButtonClick = () => {
    navigation.goBack()
  }

  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', async () => {
      await get_address();
    });
    return unsubscribe;
  }, []);

  const save_address = async (id, address_type) => {
    navigation.navigate("AddAddress", { id: id, tag_id: address_type })
    /*if (Platform.OS === "android"){
      RNAndroidLocationEnabler.promptForEnableLocationIfNeeded({interval: 10000, fastInterval: 5000})
        .then(data => {
          navigation.navigate("AddAddress", { id: id, tag_id:address_type })
        }).catch(err => {
        
      });
    }else{
      navigation.navigate("AddAddress", { id: id, tag_id:address_type })
    }*/
  }

  const select_address = async (data) => {
    //if(from == "lab_cart"){
    await props.updateAddress(data);
    handleBackButtonClick();
    //}
  }

  const get_address = async () => {
    setLoading(true);
    await axios({
      method: 'post',
      url: api_url + customer_get_address,
      data: { customer_id: global.id }
    })
      .then(async response => {
        setLoading(false);
        setAddressValue(response.data.result);
        setCount(response.data.result.length)
      })
      .catch(error => {
        setLoading(false);
        alert('Sorry something went wrong')
      });
  }

  const renderItem = ({ item }) => (
    <Animatable.View
      animation="zoomIn" // Animation effect
      duration={500} // Duration of the animation
    >
      <DropShadow
        style={{
          shadowColor: "#000",
          shadowOffset: {
            width: 0,
            height: 0,
          },
          shadowOpacity: 0.1,
          shadowRadius: 3,
        }}
      >
        <TouchableOpacity activeOpacity={1} onPress={select_address.bind(this, item)} style={{ width: '100%', flexDirection: 'row', backgroundColor: colors.theme_bg_three, borderRadius: 10, padding: 15, marginBottom: 10, }}>
          <View style={{ width: '90%', justifyContent: 'center', alignItems: 'flex-start' }}>
            <Text style={{ fontFamily: regular, fontSize: 12, color: colors.grey }}>{item.address}</Text>
          </View>
          <View style={{ width: '10%', justifyContent: 'center', alignItems: 'flex-end' }}>
            <TouchableOpacity onPress={save_address.bind(this, item.id, item.address_type)}>
              <Icon type={Icons.Ionicons} name="create-outline" color={colors.theme_bg_two} style={{ fontSize: 20 }} />
            </TouchableOpacity>
          </View>
        </TouchableOpacity>
      </DropShadow>
    </Animatable.View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar />
      <ScrollView showsVerticalScrollIndicator={false} style={{ padding: 20 }}>
        <Loader visible={loading} />
        <TouchableOpacity onPress={save_address.bind(this, 0)} style={{ width: '100%', flexDirection: 'row', backgroundColor: colors.light_blue, borderRadius: 16, padding: 16 }}>
          <View style={{ width: '100%', alignItems: 'center', justifyContent: 'center' }}>
            <Text style={{ color: colors.theme_fg, fontFamily: semibold, fontSize: 18 }}>+ Add Address</Text>
          </View>
        </TouchableOpacity>

        <View style={{ margin: 5 }} />
        <View style={styles.divider_text_container}>
          <View style={styles.line} />
          <Text style={styles.divider_text}>Saved addresses</Text>
          <View style={styles.line} />
        </View>
        <View style={{ margin: 5 }} />

        <View style={{ margin: 10 }} />
        {count == 0 ?
          <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
            {/* Image Section */}
            <View style={{ width: '100%', aspectRatio: 1 }}>
              <Image
                source={no_data} // Replace with your image path
                style={{ width: '100%', height: '100%', resizeMode: 'contain' }} // Ensures proper scaling
              />
            </View>

            {/* Text Section */}
            <Text
              style={{
                marginTop: 20,
                textAlign: 'center',
                fontFamily: semibold,
                color: color.theme_fg_two,
                fontSize: 16
              }}>
              Sorry, no data found
            </Text>
          </View>

          :
          <ContentLoader
            avatar
            aShape='square'
            aSize={20}
            pRows={2}
            pHeight={[8, 8, 20]}
            pWidth={['90%', 70, 100]}
            listSize={5}
            loading={loading}>
            <FlatList
              data={address_value}
              renderItem={renderItem}
              keyExtractor={item => item.id}
            />
          </ContentLoader>
        }
      </ScrollView>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.theme_bg_three,
  },
  divider_text_container: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 20,
  },
  line: {
    flex: 1,
    height: 1,
    backgroundColor: '#C0C0C0',
  },
  divider_text: {
    marginHorizontal: 10,
    fontSize: 12,
    color: colors.grey,
    fontFamily: semibold
  },

});


const mapDispatchToProps = (dispatch) => ({
  updateAddress: (data) => dispatch(updateAddress(data)),
});

export default connect(null, mapDispatchToProps)(AddressList);
