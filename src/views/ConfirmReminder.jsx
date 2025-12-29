import React, { useState, useEffect } from 'react';
import { StyleSheet, View, Text, SafeAreaView, ScrollView, Image, TouchableOpacity } from 'react-native';
import * as colors from '../assets/css/Colors';
import { success_reminder_icon, failed_reminder_icon, bold, regular, confirm_remainder } from '../config/Constants';
import { useNavigation, useRoute } from '@react-navigation/native';
import DropShadow from "react-native-drop-shadow";
import LottieView from 'lottie-react-native';
import { StatusBar } from '../components/StatusBar';
import ContentLoader from "react-native-easy-content-loader";
import * as Animatable from 'react-native-animatable';

const ConfirmReminder = () => {
  const navigation = useNavigation();
  const route = useRoute();

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar/>
        <ScrollView showsVerticalScrollIndicator={false}>
        <Animatable.View
        animation="zoomIn" // Animation effect
        duration={500} // Duration of the animation
      >
            <View style={{ margin:10 }} />
            <DropShadow
               style={{
				       margin:10, 
                shadowColor: "#000",
                shadowOffset: {
                    width: 0,
                    height: 0,
                    },
                shadowOpacity: 0.1,
                shadowRadius: 5,
                }}
            >   
        
                    <View style={{ padding:10, width:'100%', justifyContent:'center', borderRadius:10, backgroundColor:colors.theme_fg_three}}>
                        <Text style={{ fontFamily:bold, color:colors.theme_fg_two, fontSize:16}}>Medicine Name</Text>
                        <View style={{ margin:2}} />
                        <Text style={{ fontFamily:bold, color:colors.grey, fontSize:12}}>1 Dose</Text>
                    </View>
                    <View style={{ padding:10, width:'100%', justifyContent:'center'}}>
                        <Text style={{ fontFamily:bold, color:colors.theme_fg_two, fontSize:16}}>Medicine Name</Text>
                        <View style={{ margin:2}} />
                        <Text style={{ fontFamily:bold, color:colors.grey, fontSize:12}}>1 Dose</Text>
                    </View>
                    <View style={{ padding:10, width:'100%', justifyContent:'center'}}>
                        <Text style={{ fontFamily:bold, color:colors.theme_fg_two, fontSize:16}}>Medicine Name</Text>
                        <View style={{ margin:2}} />
                        <Text style={{ fontFamily:bold, color:colors.grey, fontSize:12}}>1 Dose</Text>
                    </View>
            </DropShadow>
            <View style={{ margin:30 }} />
            </Animatable.View>
        </ScrollView>
        <TouchableOpacity style={{ height:40, position:'absolute', bottom:10, width:'100%', backgroundColor:colors.success, padding:10, alignItems:'center', justifyContent:'center', width:'90%', marginLeft:'5%', borderRadius:10 }}>
                <Text style={{ fontFamily:bold, color:colors.theme_fg_three, fontSize:16}}>Done</Text>
        </TouchableOpacity>
    </SafeAreaView>  
  )
}
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor:colors.theme_bg_three,
  }
});

export default ConfirmReminder;
