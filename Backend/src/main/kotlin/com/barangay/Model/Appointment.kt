package com.barangay.model

import java.time.LocalDateTime

data class Appointment(
    val id: Long = 0,
    val certificateType: String = "",
    val firstName: String = "",
    val lastName: String = "",
    val middleName: String? = null,
    val birthDate: String = "",
    val sex: String = "",
    val civilStatus: String = "",
    val nationality: String = "",
    val phoneNo: String = "",
    val emailAddress: String = "",
    val address: String = "",
    val preferredDate: String = "",
    val preferredTime: String = "",
    val purpose: String = "",
    val notesUser: String? = null,
    val status: AppointmentStatus = AppointmentStatus.PENDING,
    val referenceNumber: String = "",
    val createdAt: LocalDateTime = LocalDateTime.now()
)