package com.barangay.controller

import com.barangay.model.Appointment
import com.barangay.model.AppointmentStatus
import com.barangay.service.AppointmentService
import org.springframework.http.ResponseEntity
import org.springframework.web.bind.annotation.*

@RestController
@RequestMapping("/api/appointments")
@CrossOrigin(origins = ["*"])
class AppointmentController(private val appointmentService: AppointmentService) {

    @PostMapping
    fun submitApplication(@RequestBody appointment: Appointment): ResponseEntity<Map<String, Any>> {
        val savedAppointment = appointmentService.createAppointment(appointment)
        return ResponseEntity.ok(mapOf(
            "message" to "Application submitted successfully!",
            "referenceNumber" to savedAppointment.referenceNumber,
            "appointment" to savedAppointment
        ))
    }

    @GetMapping("/track/{referenceNumber}")
    fun trackApplication(@PathVariable referenceNumber: String): ResponseEntity<Any> {
        val appointment = appointmentService.getAppointmentByReference(referenceNumber)
        return if (appointment != null) {
            ResponseEntity.ok(appointment)
        } else {
            ResponseEntity.notFound().build()
        }
    }

    @GetMapping
    fun getAllAppointments(): List<Appointment> = appointmentService.getAllAppointments()

    @GetMapping("/status/{status}")
    fun getAppointmentsByStatus(@PathVariable status: AppointmentStatus): List<Appointment> {
        return appointmentService.getAppointmentsByStatus(status)
    }

    @PutMapping("/{id}/status")
    fun updateStatus(
        @PathVariable id: Long,
        @RequestBody request: Map<String, String>
    ): ResponseEntity<Appointment> {
        val status = AppointmentStatus.valueOf(request["status"]!!.uppercase())
        val updated = appointmentService.updateAppointmentStatus(id, status)
        return if (updated != null) ResponseEntity.ok(updated)
        else ResponseEntity.notFound().build()
    }

    @PutMapping("/{id}/reschedule")
    fun rescheduleAppointment(
        @PathVariable id: Long,
        @RequestBody request: Map<String, String>
    ): ResponseEntity<Appointment> {
        val newDate = request["newDate"]!!
        val newTime = request["newTime"]!!
        val updated = appointmentService.rescheduleAppointment(id, newDate, newTime)
        return if (updated != null) ResponseEntity.ok(updated)
        else ResponseEntity.notFound().build()
    }

    @DeleteMapping("/{id}")
    fun deleteAppointment(@PathVariable id: Long): ResponseEntity<Void> {
        return if (appointmentService.deleteAppointment(id)) {
            ResponseEntity.ok().build()
        } else {
            ResponseEntity.notFound().build()
        }
    }
}