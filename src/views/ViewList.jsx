import React, { useState, useEffect } from 'react';
import { StyleSheet, View, Text, Dimensions, SafeAreaView, TouchableOpacity, Image, FlatList } from 'react-native';
import * as colors from '../assets/css/Colors';
import { regular, img_url, bold, semibold, no_data } from '../config/Constants';
import { useNavigation, useRoute } from '@react-navigation/native';
import { StatusBar } from '../components/StatusBar';
import DropShadow from "react-native-drop-shadow";
import Icon, { Icons } from '../components/Icons';


const ViewList = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const [title, setTitle] = useState(route.params.title);
  const [type, setType] = useState(route.params.type);
  const [data, setData] = useState(route.params.data);

/*   const hospital_details = (data) => {
    console.log(data.id)
    return;
    navigation.navigate("HospitalDetails", { data: data });
  } */


  const hospital_details = (hospital_id) => {
    console.log("HospitalDetails", hospital_id.id)

    navigation.navigate("HospitalDetails", { hospital_id: hospital_id.id });
  }

  const create_appointment = (doctor_details) => {
    navigation.navigate("CreateAppointment", { doctor_details: doctor_details, appointment_fee: doctor_details.appointment_fee });
  }

  const navigate_lab_details = (id, name) => {
    navigation.navigate("LabDetails", { lab_id: id, lab_name: name })
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar />
      {type == 1 &&
        <View style={{ padding: 10 }}>
          <FlatList
            data={data}
            keyExtractor={(item) => item.id.toString()}
            renderItem={({ item }) => (
              <TouchableOpacity
                activeOpacity={1}
                onPress={() => hospital_details(item)}
                style={{ flex: 1, margin: 5 }}
              >
                <DropShadow
                  style={{
                    shadowColor: "#000",
                    shadowOffset: { width: 0, height: 0 },
                    shadowOpacity: 0.1,
                    shadowRadius: 5,
                  }}
                >
                  <View style={{ borderRadius: 10, backgroundColor: colors.theme_fg_three }}>
                    <View>
                      <Image
                        style={{
                          width: "100%",
                          height: 180,
                          borderTopLeftRadius: 10,
                          borderTopRightRadius: 10,
                        }}
                        source={{ uri: img_url + item.hospital_logo }}
                      />
                    </View>
                    <View style={{ flexDirection: "row", padding: 15 }}>
                      <View style={{ width: "70%", justifyContent: "center" }}>
                        <Text style={{ color: colors.theme_fg_two, fontFamily: bold, fontSize: 16 }}>
                          {item.hospital_name}
                        </Text>
                        <View style={{ width: '100%', flexDirection: 'row', paddingLeft: 10, paddingRight: 10, alignItems: 'center' }}>
                          <Text numberOfLines={2} ellipsizeMode='tail' style={{ fontSize: 12, color: colors.grey, fontFamily: regular }}>{item.address}</Text>
                        </View>

                      </View>
                      <View style={{ width: "30%", alignItems: "flex-end", justifyContent: "center" }}>
                        <View
                          style={{
                            backgroundColor: "green",
                            padding: 5,
                            borderRadius: 5,
                            alignItems: "center",
                            justifyContent: "center",
                            flexDirection: "row",
                          }}
                        >
                          {item.overall_ratings > 0 ? (
                            <View style={{ flexDirection: "row", alignItems: "center" }}>
                              <Text style={{ fontSize: 12, color: colors.theme_fg_three, fontFamily: bold }}>
                                {item.overall_ratings}{" "}
                              </Text>
                              <Icon
                                style={{ color: colors.theme_fg_three, fontSize: 10 }}
                                type={Icons.Ionicons}
                                name="star"
                              />
                            </View>
                          ) : (
                            <Text style={{ fontSize: 12, color: colors.theme_fg_three, fontFamily: bold }}>
                              New
                            </Text>
                          )}
                        </View>
                      </View>
                    </View>
                  </View>
                </DropShadow>
              </TouchableOpacity>
            )}
          />
        </View>
      }
      {data.length == 0 &&
        <View>
          {/* Image Section */}
          <View style={{ width: '100%', }}>
            <Image
              source={no_data} // Replace with your image path
              style={{ width: '80%', height: '80%', }} // Ensures proper scaling
            />
          </View>
          {/* Text Section */}
          <Text
            style={{
              textAlign: 'center',
              fontFamily: semibold,
              fontSize: 16
            }}>
            Sorry no hospitals found...
          </Text>
        </View>
      }


      {type == 2 &&
        <View style={{ flex: 1, flexDirection: 'row', justifyContent: 'space-between', paddingLeft: 10, paddingRight: 10, paddingTop: 10 }}>
          <FlatList
            data={data}
            numColumns={3}
            renderItem={({ item }) => (
              <TouchableOpacity onPress={create_appointment.bind(this, item)} style={{ backgroundColor: colors.theme_bg_three, borderRadius: 10, width: '33%', alignItems: 'center', justifyContent: 'center', maxWidth: Dimensions.get('window').width / 2, flex: 0.5, marginBottom: 10, margin: 5 }}>
                <View style={{ width: '100%', height: 200 }}>
                  <Image style={{ height: undefined, width: undefined, flex: 1, borderRadius: 10 }} source={{ uri: img_url + item.profile_image }} />
                </View>
                <View style={{ margin: 5 }} />
                <View style={{ padding: 5 }}>
                  <Text style={{ fontSize: 14, color: colors.theme_fg, fontFamily: bold }} numberOfLines={1}>Dr.{item.doctor_name}</Text>
                  <View style={{ margin: 5 }} />
                  <Text style={{ fontSize: 12, color: colors.theme_fg_three, fontFamily: bold, letterSpacing: 0.5, backgroundColor: colors.badge_bg, borderRadius: 10, padding: 3, textAlign: 'center' }} numberOfLines={1}>{item.qualification}</Text>
                </View>
                <View style={{ margin: 5 }} />
              </TouchableOpacity>
            )}
          />
        </View>
      }
      {data.length == 0 &&
        <View>
          {/* Image Section */}
          <View style={{ width: '100%', }}>
            <Image
              source={no_data} // Replace with your image path
              style={{ width: '80%', height: '80%', }} // Ensures proper scaling
            />
          </View>
          {/* Text Section */}
          <Text
            style={{
              textAlign: 'center',
              fontFamily: semibold,
              fontSize: 16
            }}>
            Sorry no data found...
          </Text>
        </View>
      }
      {type == 3 &&
        <View style={{ flex: 1, flexDirection: 'row', justifyContent: 'space-between', paddingLeft: 10, paddingRight: 10, paddingTop: 10 }}>
          <FlatList
            data={data}
            numColumns={3}
            renderItem={({ item }) => (
              <TouchableOpacity onPress={create_appointment.bind(this, item)} style={{ backgroundColor: colors.theme_bg_three, borderRadius: 10, width: '33%', alignItems: 'center', justifyContent: 'center', maxWidth: Dimensions.get('window').width / 2, flex: 0.5, marginBottom: 10, margin: 5 }}>
                <View style={{ width: '100%', height: 200 }}>
                  <Image style={{ height: undefined, width: undefined, flex: 1, borderRadius: 10 }} source={{ uri: img_url + item.profile_image }} />
                </View>
                <View style={{ margin: 5 }} />
                <View style={{ padding: 5 }}>
                  <Text style={{ fontSize: 14, color: colors.theme_fg, fontFamily: bold }}>Dr.{item.doctor_name}</Text>
                  <View style={{ margin: 5 }} />
                  <Text style={{ fontSize: 12, color: colors.theme_fg_three, fontFamily: bold, letterSpacing: 0.5, backgroundColor: colors.badge_bg, borderRadius: 10, padding: 3, textAlign: 'center' }}>{item.qualification}</Text>
                </View>
                <View style={{ margin: 5 }} />
              </TouchableOpacity>
            )}
          />
        </View>
      }
      {data.length == 0 &&
        <View>
          {/* Image Section */}
          <View style={{ width: '100%', }}>
            <Image
              source={no_data} // Replace with your image path
              style={{ width: '80%', height: '80%', }} // Ensures proper scaling
            />
          </View>
          {/* Text Section */}
          <Text
            style={{
              textAlign: 'center',
              fontFamily: semibold,
              fontSize: 16
            }}>
            Sorry no data found...
          </Text>
        </View>
      }
      {type == 4 &&
        <View style={{ padding: 10 }}>
          <FlatList
            data={data}
            keyExtractor={(item) => item.id.toString()}
            renderItem={({ item }) => (
              <TouchableOpacity
                onPress={() => navigate_lab_details(item.id, item.lab_name)}
                style={{ marginBottom: 10 }}
              >
                <DropShadow
                  style={{
                    shadowColor: "#000",
                    shadowOffset: { width: 0, height: 0 },
                    shadowOpacity: 0.1,
                    shadowRadius: 5,
                  }}
                >
                  <View style={{ borderRadius: 10, backgroundColor: colors.theme_bg_three }}>
                    <View>
                      <Image
                        style={{
                          width: "100%",
                          height: 200,
                          borderTopLeftRadius: 10,
                          borderTopRightRadius: 10,
                        }}
                        source={{ uri: img_url + item.lab_image }}
                      />
                    </View>
                    <View style={{ padding: 15 }}>
                      <Text style={{ fontSize: 14, color: colors.theme_fg, fontFamily: bold }}>
                        {item.lab_name}
                      </Text>
                      <Text
                        numberOfLines={1}
                        ellipsizeMode="tail"
                        style={{ fontSize: 12, color: colors.grey, fontFamily: regular }}
                      >
                        {item.address}
                      </Text>
                    </View>
                  </View>
                </DropShadow>
              </TouchableOpacity>
            )}
          />
        </View>
      }
      {data.length == 0 &&
        <View>
          {/* Image Section */}
          <View style={{ width: '100%', }}>
            <Image
              source={no_data} // Replace with your image path
              style={{ width: '80%', height: '80%', }} // Ensures proper scaling
            />
          </View>
          {/* Text Section */}
          <Text
            style={{
              textAlign: 'center',
              fontFamily: semibold,
              fontSize: 16
            }}>
            Sorry no data found...
          </Text>
        </View>
      }
    </SafeAreaView>
  )
}
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.theme_bg_three,
  },
  description: {
    padding: 10
  }
});

export default ViewList;
