import React, { useState, useEffect } from 'react';
import { StyleSheet, SafeAreaView, Text, ScrollView, View, TouchableOpacity, Image, Linking, Alert } from 'react-native';
import * as colors from '../assets/css/Colors';
import { bold, regular, correct, certified, api_url, customer_lab_package_details, img_url, semibold } from '../config/Constants';
import { useNavigation, useRoute } from '@react-navigation/native';
import axios from 'axios';
import { connect } from 'react-redux';
import { updateLabPromo, updateLabAddToCart, updateLabSubTotal, updateLabCalculateTotal, updateLabTotal, updateLabId, updateCurrentLabId, labReset } from '../actions/LabOrderActions';
import { StatusBar } from '../components/StatusBar';
import * as Animatable from 'react-native-animatable';

const DoctorProfile = (props) => {

  const navigation = useNavigation();
  const route = useRoute();
  const [doctor, setDoctor] = useState(route.params.doctor_details); 


  return (
    <SafeAreaView style={styles.container}>
      <StatusBar />
      <View style={{ height:"45%",padding:10}}>
      <Image style= {{ height: undefined,width: undefined,flex: 1, borderRadius:10}} source={{uri: img_url + doctor.profile_image}} />
      </View>
      <View>
      <Text style={{ fontSize:25, fontFamily:regular, color:colors.theme_fg_two, textAlign:'center'}}>Dr.{doctor.doctor_name}</Text>
      <Text style={{ fontFamily:regular, fontSize:12, color:colors.theme_fg_two, textAlign:'center'}}>{doctor.specialist}</Text>
      </View>
      <View style={{margin:2}}/>
      <View style={{padding:10}}>
      <Text style={{ fontSize:18, color:colors.theme_fg_two, fontFamily:semibold}}>About Speacialist</Text>
      </View>
      <View style={{margin:5,paddingHorizontal:12}}>
      <Text style={{ fontSize:12, color:colors.grey, fontFamily:regular}}>{doctor.description}</Text>
      </View>
    </SafeAreaView>
    )
  }

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor:colors.theme_bg_three,
  },
  

});

function mapStateToProps(state){
  return{
    promo : state.lab_order.promo,
    sub_total : state.lab_order.sub_total,
    cart_items : state.lab_order.cart_items,
    total : state.lab_order.total,
    current_lab_id : state.lab_order.current_lab_id,
    lab_id : state.lab_order.lab_id,
  };
}

const mapDispatchToProps = (dispatch) => ({
  updateLabPromo: (data) => dispatch(updateLabPromo(data)),
  updateLabAddToCart: (data) => dispatch(updateLabAddToCart(data)),
  updateLabSubTotal: (data) => dispatch(updateLabSubTotal(data)),
  updateLabCalculateTotal: (data) => dispatch(updateLabCalculateTotal(data)),
  updateLabTotal: (data) => dispatch(updateLabTotal(data)), 
  updateLabId: (data) => dispatch(updateLabId(data)),
  updateCurrentLabId: (data) => dispatch(updateCurrentLabId(data)), 
  labReset: () => dispatch(labReset()),
});

export default connect(mapStateToProps,mapDispatchToProps)(DoctorProfile);
