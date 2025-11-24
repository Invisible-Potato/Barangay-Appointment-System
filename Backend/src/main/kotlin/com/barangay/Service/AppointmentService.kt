package com.barangay.service

import com.barangay.model.Appointment
import com.barangay.model.AppointmentStatus
import org.springframework.stereotype.Service
import java.util.concurrent.atomic.AtomicLong

@Service
class AppointmentService {
    private val appointments = mutableListOf<Appointment>()
    private val idCounter = AtomicLong(1)

    fun getAllAppointments(): List<Appointment> = appointments.sortedByDescending { it.createdAt }

    fun getAppointmentById(id: Long): Appointment? = appointments.find { it.id == id }

    fun getAppointmentByReference(ref: String): Appointment? = appointments.find { it.referenceNumber == ref }

    fun createAppointment(appointment: Appointment): Appointment {
        val referenceNumber = generateReferenceNumber()
        val newAppointment = appointment.copy(
            id = idCounter.getAndIncrement(),
            referenceNumber = referenceNumber
        )
        appointments.add(newAppointment)
        return newAppointment
    }

    fun updateAppointmentStatus(id: Long, status: AppointmentStatus): Appointment? {
        val appointment = getAppointmentById(id)
        return appointment?.let {
            val updated = it.copy(status = status)
            appointments.replaceAll { current -> if (current.id == id) updated else current }
            updated
        }
    }

    fun rescheduleAppointment(id: Long, newDate: String, newTime: String): Appointment? {
        val appointment = getAppointmentById(id)
        return appointment?.let {
            val updated = it.copy(
                preferredDate = newDate,
                preferredTime = newTime,
                status = AppointmentStatus.RESCHEDULED
            )
            appointments.replaceAll { current -> if (current.id == id) updated else current }
            updated
        }
    }

    fun deleteAppointment(id: Long): Boolean {
        return appointments.removeIf { it.id == id }
    }

    fun getAppointmentsByStatus(status: AppointmentStatus): List<Appointment> {
        return appointments.filter { it.status == status }
    }

    private fun generateReferenceNumber(): String {
        val timestamp = System.currentTimeMillis().toString().takeLast(6)
        val random = (1000..9999).random()
        return "BRGY$timestamp$random"
    }
}