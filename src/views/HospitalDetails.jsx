import React, { useState, useEffect } from 'react';
import { StyleSheet, View, Image, Text, SafeAreaView, ScrollView, Linking, ActivityIndicator, RefreshControl, FlatList, Dimensions } from 'react-native';
import { bold, api_url, img_url, regular, customer_hospital_details } from '../config/Constants';
import { useNavigation, useRoute } from '@react-navigation/native';
import * as colors from '../assets/css/Colors';
import Icon, { Icons } from '../components/Icons';
import { connect } from 'react-redux';
import DropShadow from "react-native-drop-shadow";
import StarRating from 'react-native-star-rating';
import { TouchableOpacity } from 'react-native-gesture-handler';
import axios from 'axios';

const { width } = Dimensions.get('window');

const HospitalDetails = (props) => {
    const route = useRoute();
    const navigation = useNavigation();
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [data, setData] = useState(null);
    const [hospitalId, setHospitalId] = useState(route.params?.hospital_id);

    useEffect(() => {
        if (hospitalId) {
            fetchHospitalDetails();
        } else {
            alert('Hospital ID not found');
            navigation.goBack();
        }
    }, [hospitalId]);

    const fetchHospitalDetails = async () => {
        try {
            setLoading(true);
            const response = await axios.post(api_url + customer_hospital_details, { hospital_id: hospitalId });
            if (response.data.status === 1 && response.data.result) {
                setData(response.data.result);
            } else {
                throw new Error('Invalid response data');
            }
        } catch (error) {
            console.error('Fetch hospital details error:', error);
            alert('Sorry, something went wrong');
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    const onRefresh = () => {
        setRefreshing(true);
        fetchHospitalDetails();
    };

    if (loading && !data) {
        return (
            <SafeAreaView style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: colors.light_blue }}>
                <ActivityIndicator size="large" color={colors.theme_bg} />
            </SafeAreaView>
        );
    }

    if (!data) {
        return (
            <SafeAreaView style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: colors.light_blue }}>
                <Text>No hospital data found</Text>
            </SafeAreaView>
        );
    }

    return (
        <SafeAreaView style={{ backgroundColor: colors.light_blue, flex: 1 }}>
            <ScrollView
                refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[colors.theme_bg]} />}
                showsVerticalScrollIndicator={false}
            >
                {/* Hospital Header */}
                <DropShadow style={{ margin: 10, shadowColor: "#000", shadowOffset: { width: 0, height: 0 }, shadowOpacity: 0.1, shadowRadius: 5 }}>
                    <View style={{ borderRadius: 10, backgroundColor: colors.theme_fg_three, padding: 15 }}>
                        <View style={{ flexDirection: 'row', marginBottom: 15 }}>
                            <View style={{ width: '35%', alignItems: 'flex-start', justifyContent: 'center' }}>
                                <Image source={{ uri: img_url + data.hospital_logo }} style={{ height: 80, width: 80, borderRadius: 10 }} />
                            </View>
                            <View style={{ width: '65%', alignItems: 'flex-start', justifyContent: 'center' }}>
                                <Text style={{ fontFamily: bold, fontSize: 16, color: colors.theme_fg_two }}>{data.hospital_name}</Text>
                                <Text style={{ fontFamily: regular, fontSize: 12, color: colors.grey, marginVertical: 5 }}>{data.address}</Text>
                                {data.overall_ratings !== 0 ? (
                                    <StarRating disabled maxStars={5} starSize={15} fullStarColor={colors.yellow} emptyStarColor={colors.light_grey} rating={data.overall_ratings} />
                                ) : (
                                    <View style={{ width: 50, alignItems: 'center', justifyContent: 'center', padding: 2, backgroundColor: colors.theme_bg, borderRadius: 5 }}>
                                        <Text style={{ fontSize: 10, color: colors.theme_fg_three, fontFamily: bold }}>New</Text>
                                    </View>
                                )}
                            </View>
                        </View>

                        <View style={{ marginBottom: 15 }}>
                            <Text style={{ fontFamily: bold, fontSize: 15, color: colors.grey, marginBottom: 10 }}>About Hospital</Text>
                            <Text style={{ fontFamily: regular, fontSize: 12, color: colors.grey, lineHeight: 18 }}>{data.description || 'No description available'}</Text>
                        </View>

                        <View style={{ marginBottom: 15 }}>
                            <Text style={{ fontFamily: bold, fontSize: 15, color: colors.grey, marginBottom: 10 }}>Contact Info</Text>
                            <TouchableOpacity onPress={() => data.phone_with_code && Linking.openURL('tel:' + data.phone_with_code)} style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 8 }}>
                                <View style={{ flexDirection: 'row', alignItems: 'center', width: '35%' }}>
                                    <Icon type={Icons.Ionicons} name="call-outline" style={{ fontSize: 20, color: colors.theme_fg_two, marginRight: 5 }} />
                                    <Text style={{ fontSize: 13, color: colors.theme_fg_two, fontFamily: bold }}>Phone</Text>
                                </View>
                                <Text style={{ fontSize: 13, color: colors.theme_fg, fontFamily: regular, width: '65%' }}>{data.phone_with_code}</Text>
                            </TouchableOpacity>
                            <TouchableOpacity onPress={() => data.email && Linking.openURL('mailto:' + data.email)} style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 8 }}>
                                <View style={{ flexDirection: 'row', alignItems: 'center', width: '35%' }}>
                                    <Icon type={Icons.Ionicons} name="mail-outline" style={{ fontSize: 20, color: colors.theme_fg_two, marginRight: 5 }} />
                                    <Text style={{ fontSize: 13, color: colors.theme_fg_two, fontFamily: bold }}>Email</Text>
                                </View>
                                <Text style={{ fontSize: 13, color: colors.theme_fg, fontFamily: regular, width: '65%' }}>{data.email}</Text>
                            </TouchableOpacity>
                            {data.website && (
                                <TouchableOpacity onPress={() => Linking.openURL(data.website)} style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 8 }}>
                                    <View style={{ flexDirection: 'row', alignItems: 'center', width: '35%' }}>
                                        <Icon type={Icons.Ionicons} name="globe-outline" style={{ fontSize: 20, color: colors.theme_fg_two, marginRight: 5 }} />
                                        <Text style={{ fontSize: 13, color: colors.theme_fg_two, fontFamily: bold }}>Web</Text>
                                    </View>
                                    <Text style={{ fontSize: 13, color: colors.theme_fg, fontFamily: regular, width: '65%' }}>{data.website}</Text>
                                </TouchableOpacity>
                            )}
                        </View>

                        <TouchableOpacity onPress={() => data.phone_with_code && Linking.openURL('tel:' + data.phone_with_code)} style={{ borderRadius: 5, padding: 12, borderWidth: 1, borderColor: colors.theme_fg, alignItems: 'center', justifyContent: 'center' }}>
                            <Text style={{ fontFamily: bold, fontSize: 14, color: colors.theme_fg }}>Contact Number</Text>
                        </TouchableOpacity>
                    </View>
                </DropShadow>

                {/* Doctors Section */}
                {data.doctors?.length > 0 && (
                    <DropShadow style={{ margin: 10, shadowColor: "#000", shadowOffset: { width: 0, height: 0 }, shadowOpacity: 0.1, shadowRadius: 5 }}>
                        <View style={{ borderRadius: 10, backgroundColor: colors.theme_fg_three, padding: 15 }}>
                            <Text style={{ fontFamily: bold, fontSize: 15, color: colors.grey, marginBottom: 10 }}>Our Doctors</Text>
                            {data.doctors.map((doctor) => (
                                <View key={doctor.id.toString()} style={{ flexDirection: 'row', marginVertical: 10, paddingBottom: 10, borderBottomWidth: 0.5, borderBottomColor: colors.light_grey }}>
                                    <View style={{ width: '20%', alignItems: 'flex-start', justifyContent: 'center' }}>
                                        <Image source={{ uri: img_url + doctor.profile_image }} style={{ height: 50, width: 50, borderRadius: 25 }} />
                                    </View>
                                    <View style={{ width: '80%', justifyContent: 'flex-start' }}>
                                        <Text style={{ fontSize: 15, color: colors.theme_fg_two, fontFamily: bold }}>Dr.{doctor.doctor_name}</Text>
                                        <Text style={{ fontSize: 12, color: colors.grey, fontFamily: regular }}>{doctor.specialist} - {doctor.sub_specialist}</Text>
                                        <View style={{ flexDirection: 'row', marginTop: 5 }}>
                                            {doctor.appointment_status === 1 && (
                                                <TouchableOpacity onPress={() => navigation.navigate("CreateAppointment", { doctor_details: doctor, appointment_fee: data.appointment_fee, data: data })} style={{ alignItems: 'center', justifyContent: 'center', width: 100, padding: 8, backgroundColor: colors.theme_bg, borderRadius: 10 }}>
                                                    <Text style={{ color: colors.theme_fg_three, fontSize: 12, fontFamily: bold }}>Book Now</Text>
                                                </TouchableOpacity>
                                            )}
                                            <View style={{ width: 10 }} />
                                            <TouchableOpacity onPress={() => navigation.navigate("DoctorProfile", { doctor_details: doctor })} style={{ alignItems: 'center', justifyContent: 'center', width: 100, padding: 8, backgroundColor: colors.regular_blue, borderRadius: 10 }}>
                                                <Text style={{ color: colors.theme_fg_three, fontSize: 12, fontFamily: bold }}>View Details</Text>
                                            </TouchableOpacity>
                                        </View>
                                    </View>
                                </View>
                            ))}
                        </View>
                    </DropShadow>
                )}

                {/* Labs Section */}
                {data.our_labs?.length > 0 && (
                    <DropShadow style={{ margin: 10, shadowColor: "#000", shadowOffset: { width: 0, height: 0 }, shadowOpacity: 0.1, shadowRadius: 5 }}>
                        <View style={{ borderRadius: 10, backgroundColor: colors.theme_fg_three, padding: 15 }}>
                            <Text style={{ fontFamily: bold, fontSize: 15, color: colors.grey, marginBottom: 10 }}>Our Labs</Text>
                            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                                {data.our_labs.map((lab) => (
                                    <TouchableOpacity key={lab.id.toString()} onPress={() => navigation.navigate("LabDetails", { lab_id: lab.id, lab_name: lab.lab_name })} style={{ margin: 5 }}>
                                        <DropShadow style={{ shadowColor: "#000", shadowOffset: { width: 0, height: 0 }, shadowOpacity: 0.1, shadowRadius: 5 }}>
                                            <View style={{ alignItems: 'center', borderRadius: 10, backgroundColor: colors.theme_fg_three, width: 160 }}>
                                                <View style={{ width: '100%', height: 100 }}>
                                                    <Image source={{ uri: img_url + lab.lab_image }} style={{ width: undefined, height: undefined, flex: 1, borderTopLeftRadius: 10, borderTopRightRadius: 10 }} />
                                                </View>
                                                <Text style={{ fontSize: 14, color: colors.theme_fg_two, fontFamily: bold, marginTop: 10 }}>{lab.lab_name}</Text>
                                                <Text numberOfLines={2} ellipsizeMode='tail' style={{ color: colors.grey, fontFamily: regular, fontSize: 12, textAlign: 'center', margin: 10 }}>{lab.address}</Text>
                                            </View>
                                        </DropShadow>
                                    </TouchableOpacity>
                                ))}
                            </ScrollView>
                        </View>
                    </DropShadow>
                )}

                {/* Pharmacies Section */}
                {data.our_vendors?.length > 0 && (
                    <DropShadow style={{ margin: 10, shadowColor: "#000", shadowOffset: { width: 0, height: 0 }, shadowOpacity: 0.1, shadowRadius: 5 }}>
                        <View style={{ borderRadius: 10, backgroundColor: colors.theme_fg_three, padding: 15 }}>
                            <Text style={{ fontFamily: bold, fontSize: 15, color: colors.grey, marginBottom: 10 }}>Our Pharmacies</Text>
                            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                                {data.our_vendors.map((vendor) => (
                                    <DropShadow key={vendor.id.toString()} style={{ shadowColor: "#000", shadowOffset: { width: 0, height: 0 }, shadowOpacity: 0.1, shadowRadius: 5 }}>
                                        <TouchableOpacity onPress={() => navigation.navigate("PharmCategories", { pharm_id: vendor.id, vendor_name: vendor.store_name })} style={{ alignItems: 'center', borderRadius: 10, backgroundColor: colors.theme_fg_three, width: 160, margin: 5 }}>
                                            <View style={{ width: '100%', height: 100 }}>
                                                <Image source={{ uri: img_url + vendor.store_image }} style={{ width: undefined, height: undefined, flex: 1, borderTopLeftRadius: 10, borderTopRightRadius: 10 }} />
                                            </View>
                                            <Text style={{ fontSize: 14, color: colors.theme_fg_two, fontFamily: bold, marginTop: 10 }}>{vendor.store_name}</Text>
                                            <Text numberOfLines={2} ellipsizeMode='tail' style={{ color: colors.grey, fontFamily: regular, fontSize: 12, textAlign: 'center', margin: 10 }}>{vendor.address}</Text>
                                        </TouchableOpacity>
                                    </DropShadow>
                                ))}
                            </ScrollView>
                        </View>
                    </DropShadow>
                )}

                {/* Departments Section */}
                {data.departments?.length > 0 && (
                    <DropShadow style={{ margin: 10, shadowColor: "#000", shadowOffset: { width: 0, height: 0 }, shadowOpacity: 0.1, shadowRadius: 5 }}>
                        <View style={{ borderRadius: 10, backgroundColor: colors.theme_fg_three, padding: 15 }}>
                            <Text style={{ fontFamily: bold, fontSize: 15, color: colors.grey, marginBottom: 10 }}>Departments and Services</Text>
                            {data.departments.map((dept) => (
                                <View key={dept.id.toString()} style={{ flexDirection: 'row', alignItems: 'center', marginVertical: 8 }}>
                                    <View style={{ width: '10%', alignItems: 'center' }}>
                                        <Image source={{ uri: img_url + dept.image }} style={{ height: 20, width: 20, borderRadius: 5 }} />
                                    </View>
                                    <View style={{ width: '90%', paddingHorizontal: 10 }}>
                                        <Text style={{ fontSize: 13, color: colors.theme_fg_two, fontFamily: regular }}>{dept.name}</Text>
                                    </View>
                                </View>
                            ))}
                        </View>
                    </DropShadow>
                )}

                {/* Facilities Section */}
                {data.facilities?.length > 0 && (
                    <DropShadow style={{ margin: 10, shadowColor: "#000", shadowOffset: { width: 0, height: 0 }, shadowOpacity: 0.1, shadowRadius: 5 }}>
                        <View style={{ borderRadius: 10, backgroundColor: colors.theme_fg_three, padding: 15 }}>
                            <Text style={{ fontFamily: bold, fontSize: 15, color: colors.grey, marginBottom: 10 }}>Amenities</Text>
                            {data.facilities.map((facility) => (
                                <View key={facility.id.toString()} style={{ flexDirection: 'row', alignItems: 'center', marginVertical: 8 }}>
                                    <View style={{ width: '10%', alignItems: 'center' }}>
                                        <Image source={{ uri: img_url + facility.icon }} style={{ height: 20, width: 20, borderRadius: 5 }} />
                                    </View>
                                    <View style={{ width: '90%', paddingHorizontal: 10 }}>
                                        <Text style={{ fontSize: 13, color: colors.theme_fg_two, fontFamily: regular }}>{facility.name}</Text>
                                    </View>
                                </View>
                            ))}
                        </View>
                    </DropShadow>
                )}

                {/* Gallery Section */}
                {data.galleries?.length > 0 && (
                    <DropShadow style={{ margin: 10, shadowColor: "#000", shadowOffset: { width: 0, height: 0 }, shadowOpacity: 0.1, shadowRadius: 5 }}>
                        <View style={{ borderRadius: 10, backgroundColor: colors.theme_fg_three, padding: 15 }}>
                            <Text style={{ fontFamily: bold, fontSize: 15, color: colors.grey, marginBottom: 10 }}>Our Gallery</Text>
                            <ScrollView horizontal showsHorizontalScrollIndicator={false} pagingEnabled={true}>
                                {data.galleries.map((gallery) => (
                                    <View key={gallery.id.toString()} style={{ width: 200, height: 200, margin: 5 }}>
                                        <Image style={{ flex: 1, borderRadius: 10 }} source={{ uri: gallery.src }} />
                                    </View>
                                ))}
                            </ScrollView>
                        </View>
                    </DropShadow>
                )}

                {/* Insurance Section */}
                {data.insurances?.length > 0 && (
                    <DropShadow style={{ margin: 10, shadowColor: "#000", shadowOffset: { width: 0, height: 0 }, shadowOpacity: 0.1, shadowRadius: 5 }}>
                        <View style={{ borderRadius: 10, backgroundColor: colors.theme_fg_three, padding: 15 }}>
                            <Text style={{ fontFamily: bold, fontSize: 15, color: colors.grey, marginBottom: 10 }}>Hospital Insurance</Text>
                            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                                {data.insurances.map((insurance) => (
                                    <TouchableOpacity key={insurance.id.toString()} onPress={() => insurance.insurance_link && Linking.openURL(insurance.insurance_link)} style={{ alignItems: 'center', margin: 5, width: 90, backgroundColor: colors.theme_bg_three, borderRadius: 10, padding: 10 }}>
                                        <Image source={{ uri: img_url + insurance.insurance_logo }} style={{ height: 70, width: 70, borderRadius: 5, borderColor: colors.light_grey, borderWidth: 1 }} />
                                        <Text style={{ fontSize: 12, color: colors.theme_fg_two, fontFamily: regular, textAlign: 'center', marginTop: 5 }}>{insurance.insurance_name}</Text>
                                    </TouchableOpacity>
                                ))}
                            </ScrollView>
                        </View>
                    </DropShadow>
                )}

                {/* Hospital Services Section */}
                {data.hospital_services?.length > 0 && (
                    <DropShadow style={{ margin: 10, shadowColor: "#000", shadowOffset: { width: 0, height: 0 }, shadowOpacity: 0.1, shadowRadius: 5 }}>
                        <View style={{ borderRadius: 10, backgroundColor: colors.theme_fg_three, padding: 15 }}>
                            <Text style={{ fontFamily: bold, fontSize: 15, color: colors.grey, marginBottom: 10 }}>Hospital Services</Text>
                            {data.hospital_services.map((service) => (
                                <View key={service.id.toString()} style={{ flexDirection: 'row', alignItems: 'center', marginVertical: 8 }}>
                                    <View style={{ width: '10%', alignItems: 'center' }}>
                                        <Image source={{ uri: img_url + service.service_icon }} style={{ height: 20, width: 20, borderRadius: 5 }} />
                                    </View>
                                    <View style={{ width: '70%', paddingHorizontal: 10 }}>
                                        <Text style={{ fontSize: 13, color: colors.theme_fg_two, fontFamily: regular }}>{service.service_name}</Text>
                                    </View>
                                    <View style={{ width: '20%', alignItems: 'flex-end' }}>
                                        <Text style={{ fontSize: 15, color: colors.theme_fg, fontFamily: regular }}>{global.currency || '₹'}{service.starting_from}</Text>
                                    </View>
                                </View>
                            ))}
                        </View>
                    </DropShadow>
                )}
            </ScrollView>
        </SafeAreaView>
    );
};

export default connect(null, null)(HospitalDetails);