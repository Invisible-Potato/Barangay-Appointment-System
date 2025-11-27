package com.barangay.model

import java.time.LocalDateTime
import com.fasterxml.jackson.annotation.JsonProperty

data class Appointment(
    val id: Long = 0, // Val is fine now because you use .copy()

    // These map the JSON from your frontend to Kotlin variables
    @JsonProperty("certificate_type") val certificateType: String = "",
    @JsonProperty("first_name") val firstName: String = "",
    @JsonProperty("last_name") val lastName: String = "",
    @JsonProperty("middle_name") val middleName: String? = null,
    @JsonProperty("birth_date") val birthDate: String = "",
    @JsonProperty("sex") val sex: String = "",
    @JsonProperty("civil_status") val civilStatus: String = "",
    @JsonProperty("nationality") val nationality: String = "",
    @JsonProperty("phone_no") val phoneNo: String = "",
    @JsonProperty("email_address") val emailAddress: String = "",
    @JsonProperty("address") val address: String = "",
    @JsonProperty("preferred_date") val preferredDate: String = "",
    @JsonProperty("preferred_time") val preferredTime: String = "",
    @JsonProperty("purpose") val purpose: String = "",
    @JsonProperty("specify_purpose") val specifyPurpose: String? = null,

    val notesUser: String? = null,
    val status: AppointmentStatus = AppointmentStatus.PENDING,
    val referenceNumber: String = "",
    val createdAt: LocalDateTime = LocalDateTime.now()
)