# Requirements Document

## Introduction

Gosyt es una plataforma SaaS multiempresa para gestión de órdenes de trabajo que opera en DOS MODALIDADES distintas:

**Modo Interno (Internal_Mode)**: Para empresas que gestionan operaciones internas sin clientes externos. Incluye mantenimiento de instalaciones propias, logística interna, operaciones de planta, control de activos, y gestión de proyectos internos. Los roles son: Dueño → Jefe/Coordinador → Técnico/Operario, y las órdenes representan tareas internas de la empresa.

**Modo Externo (External_Mode)**: Para empresas que prestan servicios técnicos a clientes finales. Incluye servicios de campo, reparaciones, instalaciones y mantenimiento para clientes externos. Los roles son los mismos, pero las órdenes están vinculadas a clientes externos y requieren funcionalidades adicionales como portales de cliente y feedback. Dentro de este modo, existe una vertical especializada para empresas de MANTENIMIENTO LOCATIVO E INFRAESTRUCTURA que gestionan contratos recurrentes con clientes corporativos, múltiples propiedades por cliente, inspecciones periódicas, cumplimiento normativo y certificaciones de equipos especializados (HVAC, eléctricos, plomería, estructurales).

Este documento define los requerimientos para características diferenciadoras que posicionarán a Gosyt como líder en ambos mercados, aprovechando IA integrada, UX/UI superior, colaboración en tiempo real y analítica avanzada. El objetivo es transformar Gosyt en una solución inteligente que anticipa problemas, optimiza recursos y se adapta al contexto operacional de cada empresa.

## Glossary

- **Gosyt_Platform**: Sistema SaaS multiempresa para gestión de órdenes de trabajo
- **Internal_Mode**: Modalidad operacional para empresas que gestionan trabajos internos sin clientes externos
- **External_Mode**: Modalidad operacional para empresas que prestan servicios a clientes finales
- **Internal_Work_Order**: Orden de trabajo para tareas internas de la empresa (mantenimiento, logística, proyectos)
- **External_Work_Order**: Orden de trabajo vinculada a un cliente externo que requiere servicio
- **Work_Order**: Orden de trabajo asignada a un técnico (puede ser interna o externa según el modo)
- **Field_Technician**: Empleado que ejecuta órdenes de trabajo en campo o instalaciones
- **Manager**: Usuario con rol de Jefe que supervisa técnicos y órdenes
- **Owner**: Usuario con rol de Dueño que administra la empresa
- **AI_Assistant**: Asistente conversacional basado en LLM integrado en la plataforma
- **Predictive_Engine**: Motor de predicción que analiza patrones históricos
- **Real_Time_Dashboard**: Panel de control con actualización en tiempo real
- **Smart_Alert**: Alerta inteligente generada por análisis de IA
- **Gamification_System**: Sistema de puntos, logros y rankings para técnicos
- **Collaborative_Workspace**: Espacio de trabajo compartido con edición simultánea
- **Voice_Command_Interface**: Interfaz de comandos por voz para técnicos en campo
- **Offline_Mode**: Modo de operación sin conexión a internet
- **Smart_Scheduler**: Planificador inteligente de órdenes basado en IA
- **Quality_Score**: Puntuación de calidad calculada por múltiples factores
- **Customer_Portal**: Portal web para que clientes finales consulten sus órdenes (solo External_Mode)
- **Mobile_App**: Aplicación móvil nativa para técnicos de campo
- **Analytics_Engine**: Motor de analítica avanzada con visualizaciones interactivas
- **Anomaly_Detector**: Detector de anomalías en patrones de trabajo
- **Knowledge_Base**: Base de conocimiento con soluciones a problemas comunes
- **Auto_Documentation**: Sistema de documentación automática de procedimientos
- **Asset**: Activo interno de la empresa (equipo, instalación, vehículo, herramienta)
- **Preventive_Maintenance**: Mantenimiento programado para prevenir fallas en activos
- **Internal_Project**: Proyecto interno que agrupa múltiples órdenes de trabajo relacionadas
- **Tool_Inventory**: Inventario de herramientas y materiales para operaciones internas
- **Facility**: Propiedad, edificio o instalación que requiere servicios de mantenimiento locativo
- **Maintenance_Contract**: Contrato recurrente con un cliente para prestación de servicios de mantenimiento con SLA definidos
- **Inspection**: Revisión programada de instalaciones o equipos con checklist digital
- **Compliance_Report**: Reporte de cumplimiento normativo y certificaciones para clientes corporativos
- **Property_Manager**: Contacto del cliente responsable de la gestión de una o múltiples propiedades
- **Service_Level_Agreement**: Acuerdo de nivel de servicio que define tiempos de respuesta y resolución comprometidos
- **Certification**: Certificación técnica de equipos o sistemas que requiere renovación periódica
- **Equipment_Warranty**: Garantía de equipos con fechas de vencimiento y condiciones específicas
- **Employee_Bulk_Upload**: Proceso de carga masiva de empleados mediante archivo Excel
- **Excel_Template**: Plantilla Excel predefinida con formato y columnas específicas para carga de datos
- **HR_Integration_API**: API REST para integración con sistemas externos de recursos humanos
- **Bulk_Validation_Report**: Reporte detallado de errores y advertencias en procesos de carga masiva
- **Subscription**: Suscripción activa de una empresa a un plan de precios específico
- **Plan**: Plan de precios con límites de técnicos y funcionalidades incluidas
- **Trial_Period**: Período de prueba gratuito de 20 días con acceso completo
- **Plan_Limit**: Límite de técnicos permitidos según el plan contratado

## Requirements

### Requirement 1: Asistente de IA Conversacional Contextual

**User Story:** Como Manager o Owner, quiero consultar información de mi operación usando lenguaje natural, para obtener respuestas inmediatas sin navegar por múltiples pantallas.

#### Acceptance Criteria

1. WHEN un usuario escribe una pregunta en lenguaje natural, THE AI_Assistant SHALL interpretar la intención y extraer entidades relevantes (técnicos, fechas, estados)
2. THE AI_Assistant SHALL responder en formato JSON estructurado y en lenguaje natural simultáneamente
3. WHEN se solicita información sensible, THE AI_Assistant SHALL anonimizar nombres de clientes y empleados antes de procesar con LLM externo
4. THE AI_Assistant SHALL mantener contexto de conversación durante la sesión del usuario
5. WHERE el usuario tiene rol de Owner, THE AI_Assistant SHALL generar informes ejecutivos con insights de negocio
6. WHEN la pregunta requiere datos en tiempo real, THE AI_Assistant SHALL consultar la base de datos actualizada antes de responder
7. THE AI_Assistant SHALL sugerir preguntas de seguimiento relevantes basadas en el contexto

### Requirement 2: Predicción Inteligente de Cuellos de Botella

**User Story:** Como Manager, quiero recibir alertas predictivas sobre posibles retrasos o sobrecarga, para tomar acciones preventivas antes de que ocurran problemas.

#### Acceptance Criteria

1. THE Predictive_Engine SHALL analizar patrones históricos de órdenes completadas cada 6 horas
2. WHEN un Field_Technician tiene más de 5 órdenes activas, THE Predictive_Engine SHALL calcular probabilidad de retraso
3. IF la probabilidad de retraso supera 70%, THEN THE Gosyt_Platform SHALL generar una Smart_Alert para el Manager
4. THE Smart_Alert SHALL incluir recomendaciones específicas (reasignar órdenes, solicitar apoyo, ajustar prioridades)
5. THE Predictive_Engine SHALL identificar técnicos en riesgo de burnout basado en carga de trabajo sostenida
6. WHEN se detecta un patrón de órdenes que exceden tiempo estimado en una zona geográfica, THE Predictive_Engine SHALL alertar sobre posible problema sistémico
7. THE Gosyt_Platform SHALL permitir al Manager aceptar o descartar recomendaciones con feedback para mejorar el modelo

### Requirement 3: Planificador Inteligente de Órdenes

**User Story:** Como Manager, quiero que el sistema sugiera la mejor asignación de órdenes a técnicos, para optimizar tiempos de desplazamiento y balancear carga de trabajo.

#### Acceptance Criteria

1. WHEN se crea una nueva Work_Order, THE Smart_Scheduler SHALL calcular el técnico óptimo considerando ubicación, especialización y carga actual
2. THE Smart_Scheduler SHALL estimar tiempo de desplazamiento usando datos geográficos reales
3. THE Smart_Scheduler SHALL priorizar técnicos con menor carga de trabajo cuando las habilidades son equivalentes
4. WHERE múltiples órdenes están pendientes en la misma zona, THE Smart_Scheduler SHALL sugerir asignación en lote al mismo técnico
5. THE Smart_Scheduler SHALL considerar horarios de disponibilidad y turnos de técnicos
6. WHEN un técnico completa una orden, THE Smart_Scheduler SHALL sugerir la siguiente orden óptima basada en su ubicación actual
7. THE Gosyt_Platform SHALL permitir al Manager ajustar manualmente las sugerencias del Smart_Scheduler

### Requirement 4: Gamificación y Rankings de Desempeño

**User Story:** Como Field_Technician, quiero ver mi desempeño en rankings y ganar logros, para sentirme motivado y reconocido por mi trabajo.

#### Acceptance Criteria

1. THE Gamification_System SHALL calcular puntos por orden completada basado en complejidad, tiempo de respuesta y calidad
2. THE Gamification_System SHALL mantener rankings semanales, mensuales y anuales por técnico
3. WHEN un Field_Technician alcanza un hito (10 órdenes sin retraso, 50 órdenes completadas), THE Gamification_System SHALL otorgar un logro digital
4. THE Gamification_System SHALL mostrar progreso hacia el siguiente nivel en el dashboard del técnico
5. WHERE el Owner habilita la función, THE Gamification_System SHALL mostrar rankings públicos entre técnicos de la empresa
6. THE Gamification_System SHALL calcular Quality_Score basado en feedback de clientes, tiempo de resolución, reincidencia, cumplimiento de SLA y validación del Manager
7. THE Gosyt_Platform SHALL permitir al Owner configurar bonificaciones monetarias vinculadas a logros específicos

### Requirement 5: Interfaz de Comandos por Voz para Técnicos

**User Story:** Como Field_Technician, quiero actualizar el estado de órdenes usando comandos de voz, para trabajar manos libres mientras realizo tareas técnicas.

#### Acceptance Criteria

1. THE Voice_Command_Interface SHALL reconocer comandos en español para actualizar estado de órdenes
2. WHEN un Field_Technician dice "completar orden", THE Voice_Command_Interface SHALL solicitar confirmación verbal antes de ejecutar
3. THE Voice_Command_Interface SHALL permitir agregar notas de voz que se transcriben automáticamente a texto
4. THE Voice_Command_Interface SHALL funcionar en Offline_Mode y sincronizar cuando haya conexión
5. WHERE el ruido ambiental es alto, THE Voice_Command_Interface SHALL solicitar repetición del comando
6. THE Voice_Command_Interface SHALL soportar comandos para iniciar orden, pausar, agregar evidencia fotográfica y solicitar apoyo
7. THE Gosyt_Platform SHALL registrar en auditoría todas las acciones ejecutadas por voz con timestamp

### Requirement 6: Modo Offline Inteligente para Técnicos

**User Story:** Como Field_Technician, quiero trabajar sin conexión a internet y que mis cambios se sincronicen automáticamente, para no perder productividad en zonas sin cobertura.

#### Acceptance Criteria

1. THE Mobile_App SHALL detectar automáticamente pérdida de conexión y activar Offline_Mode
2. WHILE en Offline_Mode, THE Mobile_App SHALL permitir actualizar estado de órdenes, agregar fotos y notas
3. THE Mobile_App SHALL almacenar cambios localmente en una cola de sincronización
4. WHEN la conexión se restablece, THE Mobile_App SHALL sincronizar cambios automáticamente en orden cronológico
5. IF ocurre un conflicto de sincronización, THEN THE Mobile_App SHALL notificar al técnico y solicitar resolución manual
6. THE Mobile_App SHALL pre-cargar información de órdenes asignadas para acceso offline
7. THE Mobile_App SHALL mostrar indicador visual claro del estado de conexión y cantidad de cambios pendientes de sincronizar

### Requirement 7: Dashboard en Tiempo Real con Mapa Interactivo

**User Story:** Como Manager, quiero ver la ubicación y estado de todos mis técnicos en un mapa en tiempo real, para coordinar operaciones y responder rápidamente a emergencias.

#### Acceptance Criteria

1. THE Real_Time_Dashboard SHALL mostrar ubicación GPS de técnicos activos en un mapa interactivo
2. THE Real_Time_Dashboard SHALL actualizar posiciones cada 30 segundos sin recargar la página
3. WHEN se hace clic en un técnico en el mapa, THE Real_Time_Dashboard SHALL mostrar sus órdenes activas y estado actual
4. THE Real_Time_Dashboard SHALL usar códigos de color para indicar estado (disponible, en ruta, trabajando, sobrecargado)
5. WHERE múltiples técnicos están en la misma ubicación, THE Real_Time_Dashboard SHALL agrupar marcadores con contador
6. THE Real_Time_Dashboard SHALL permitir filtrar técnicos por zona, especialización o estado
7. WHEN un técnico solicita apoyo, THE Real_Time_Dashboard SHALL resaltar su ubicación y mostrar técnicos cercanos disponibles

### Requirement 8: Detección de Anomalías y Patrones Inusuales

**User Story:** Como Owner, quiero recibir alertas sobre comportamientos anómalos en mi operación, para detectar fraudes, ineficiencias o problemas sistémicos.

#### Acceptance Criteria

1. THE Anomaly_Detector SHALL analizar patrones de trabajo de cada técnico semanalmente
2. WHEN un Field_Technician reporta tiempos de trabajo significativamente diferentes a su promedio histórico, THE Anomaly_Detector SHALL generar una alerta
3. THE Anomaly_Detector SHALL detectar órdenes que permanecen en estado "en progreso" por más de 3 veces el tiempo estimado
4. IF un técnico reporta múltiples órdenes completadas en ubicaciones geográficamente imposibles en el tiempo registrado, THEN THE Anomaly_Detector SHALL alertar sobre posible fraude
5. THE Anomaly_Detector SHALL identificar clientes con tasa de reincidencia anormalmente alta
6. THE Anomaly_Detector SHALL detectar patrones de órdenes canceladas o rechazadas por encima del promedio
7. THE Gosyt_Platform SHALL permitir al Owner investigar cada anomalía con acceso a logs detallados y evidencias

### Requirement 9: Portal de Cliente con Seguimiento en Tiempo Real

**User Story:** Como cliente final, quiero consultar el estado de mi orden de servicio en tiempo real, para saber cuándo llegará el técnico sin necesidad de llamar.

#### Acceptance Criteria

1. THE Customer_Portal SHALL ser accesible mediante un enlace único enviado por email o SMS
2. THE Customer_Portal SHALL mostrar estado actual de la orden (pendiente, asignada, en ruta, en progreso, completada)
3. WHEN el técnico está en ruta, THE Customer_Portal SHALL mostrar tiempo estimado de llegada actualizado
4. THE Customer_Portal SHALL permitir al cliente enviar mensajes al técnico asignado
5. WHERE la orden está completada, THE Customer_Portal SHALL solicitar calificación y comentarios del servicio
6. THE Customer_Portal SHALL mostrar información del técnico asignado (nombre, foto, especialización)
7. THE Customer_Portal SHALL funcionar sin requerir registro o login del cliente

### Requirement 10: Base de Conocimiento Inteligente con Búsqueda Semántica

**User Story:** Como Field_Technician, quiero buscar soluciones a problemas técnicos usando lenguaje natural, para resolver incidencias más rápido sin llamar a soporte.

#### Acceptance Criteria

1. THE Knowledge_Base SHALL indexar documentos técnicos, manuales y casos resueltos previamente
2. WHEN un Field_Technician busca usando lenguaje natural, THE Knowledge_Base SHALL usar búsqueda semántica para encontrar contenido relevante
3. THE Knowledge_Base SHALL mostrar resultados ordenados por relevancia con extractos destacados
4. THE Knowledge_Base SHALL permitir a técnicos marcar soluciones como útiles o no útiles
5. WHERE un técnico resuelve un problema no documentado, THE Knowledge_Base SHALL sugerir crear un nuevo artículo
6. THE Knowledge_Base SHALL estar disponible en Offline_Mode con contenido pre-descargado
7. THE AI_Assistant SHALL sugerir artículos de Knowledge_Base relevantes basados en el tipo de orden activa

### Requirement 11: Analítica Avanzada con Visualizaciones Interactivas

**User Story:** Como Owner, quiero explorar métricas de mi operación con gráficos interactivos y filtros dinámicos, para tomar decisiones basadas en datos.

#### Acceptance Criteria

1. THE Analytics_Engine SHALL generar dashboards con gráficos de barras, líneas, mapas de calor y diagramas de dispersión
2. THE Analytics_Engine SHALL permitir filtrar datos por rango de fechas, técnico, zona geográfica y tipo de servicio
3. WHEN se hace clic en un punto de datos, THE Analytics_Engine SHALL mostrar detalles y permitir drill-down
4. THE Analytics_Engine SHALL calcular KPIs automáticamente (tiempo promedio de resolución, tasa de primera vez bien, satisfacción del cliente)
5. THE Analytics_Engine SHALL comparar métricas actuales vs período anterior con indicadores de tendencia
6. THE Analytics_Engine SHALL permitir exportar reportes en PDF y Excel con gráficos incluidos
7. WHERE el Owner configura alertas, THE Analytics_Engine SHALL notificar cuando un KPI supera umbrales definidos

### Requirement 12: Colaboración en Tiempo Real entre Técnicos

**User Story:** Como Field_Technician, quiero solicitar ayuda a otro técnico y compartir mi pantalla o fotos en tiempo real, para resolver problemas complejos colaborativamente.

#### Acceptance Criteria

1. THE Collaborative_Workspace SHALL permitir a un técnico invitar a otro técnico a una sesión de colaboración
2. WHEN se acepta una invitación, THE Collaborative_Workspace SHALL abrir un chat en tiempo real con la orden compartida
3. THE Collaborative_Workspace SHALL permitir compartir fotos y videos en tiempo real durante la sesión
4. THE Collaborative_Workspace SHALL permitir anotaciones sobre fotos compartidas visibles para ambos técnicos
5. WHERE ambos técnicos están en la misma orden, THE Collaborative_Workspace SHALL mostrar cambios en tiempo real
6. THE Collaborative_Workspace SHALL registrar toda la sesión de colaboración en el historial de la orden
7. THE Gosyt_Platform SHALL notificar al Manager cuando se inicia una sesión de colaboración

### Requirement 13: Documentación Automática de Procedimientos

**User Story:** Como Owner, quiero que el sistema genere automáticamente documentación de procedimientos basada en órdenes exitosas, para estandarizar procesos y capacitar nuevos técnicos.

#### Acceptance Criteria

1. WHEN una Work_Order se completa exitosamente, THE Auto_Documentation SHALL analizar pasos, tiempos y evidencias
2. THE Auto_Documentation SHALL identificar patrones comunes en órdenes similares completadas
3. WHERE existen 10 o más órdenes similares exitosas, THE Auto_Documentation SHALL generar un procedimiento estándar sugerido
4. THE Auto_Documentation SHALL incluir fotos de referencia, tiempos estimados por paso y materiales requeridos
5. THE Auto_Documentation SHALL presentar el procedimiento al Owner para revisión y aprobación
6. WHEN se aprueba un procedimiento, THE Auto_Documentation SHALL agregarlo a Knowledge_Base automáticamente
7. THE Auto_Documentation SHALL actualizar procedimientos existentes cuando se identifican mejoras en órdenes recientes

### Requirement 14: Integración con Asistentes de Voz Externos

**User Story:** Como Manager, quiero consultar el estado de mi operación usando Alexa o Google Assistant, para obtener información sin abrir la aplicación.

#### Acceptance Criteria

1. THE Gosyt_Platform SHALL proporcionar una skill para Amazon Alexa y una action para Google Assistant
2. WHEN un Manager pregunta "¿cuántas órdenes están pendientes?", THE Gosyt_Platform SHALL responder con el número actualizado
3. THE Gosyt_Platform SHALL autenticar al usuario mediante vinculación de cuenta OAuth
4. THE Gosyt_Platform SHALL responder preguntas sobre técnicos disponibles, órdenes críticas y alertas activas
5. WHERE se solicita información sensible, THE Gosyt_Platform SHALL anonimizar datos en la respuesta de voz
6. THE Gosyt_Platform SHALL permitir ejecutar acciones simples por voz (marcar orden como urgente, solicitar reporte)
7. THE Gosyt_Platform SHALL registrar todas las consultas por voz en auditoría con timestamp

### Requirement 15: Sistema de Calidad con Feedback Multicanal

**User Story:** Como Owner, quiero recopilar feedback de clientes por múltiples canales y analizar sentimiento automáticamente, para mejorar continuamente la calidad del servicio.

#### Acceptance Criteria

1. WHEN una Work_Order se completa, THE Gosyt_Platform SHALL enviar solicitud de feedback por email, SMS y WhatsApp
2. THE Gosyt_Platform SHALL permitir calificación rápida con estrellas y comentario opcional
3. THE Gosyt_Platform SHALL analizar sentimiento de comentarios usando procesamiento de lenguaje natural
4. WHERE el sentimiento es negativo, THE Gosyt_Platform SHALL generar una alerta inmediata al Manager
5. THE Gosyt_Platform SHALL calcular Net Promoter Score (NPS) automáticamente por período
6. THE Gosyt_Platform SHALL identificar palabras clave frecuentes en feedback negativo para detectar problemas recurrentes
7. THE Gosyt_Platform SHALL vincular feedback a Quality_Score del técnico asignado
8. THE Gosyt_Platform SHALL permitir al Manager calificar órdenes completadas con comentarios internos

### Requirement 16: Gestión Inteligente de Activos Internos

**User Story:** Como Owner, quiero gestionar el ciclo de vida completo de mis activos internos (equipos, instalaciones, vehículos), para maximizar su vida útil y minimizar tiempos de inactividad.

#### Acceptance Criteria

1. THE Gosyt_Platform SHALL permitir registrar activos con información detallada (marca, modelo, número de serie, ubicación, fecha de adquisición)
2. THE Gosyt_Platform SHALL vincular cada Internal_Work_Order a uno o más activos específicos
3. THE Gosyt_Platform SHALL mantener historial completo de mantenimientos y reparaciones por activo
4. THE Gosyt_Platform SHALL calcular costo total de propiedad (TCO) por activo incluyendo mantenimientos, reparaciones y tiempo de inactividad
5. WHEN un activo acumula costos de mantenimiento superiores al 60% de su valor de reposición, THE Gosyt_Platform SHALL alertar al Owner sobre posible reemplazo
6. THE Gosyt_Platform SHALL generar códigos QR únicos por activo para escaneo rápido desde Mobile_App
7. THE Gosyt_Platform SHALL permitir adjuntar documentos técnicos, manuales y certificados a cada activo

### Requirement 17: Planificación de Mantenimiento Preventivo Automatizado

**User Story:** Como Manager, quiero que el sistema genere automáticamente órdenes de mantenimiento preventivo basadas en calendarios y uso de activos, para prevenir fallas y cumplir con normativas.

#### Acceptance Criteria

1. THE Gosyt_Platform SHALL permitir configurar planes de Preventive_Maintenance por tipo de activo o equipo
2. THE Gosyt_Platform SHALL soportar disparadores basados en tiempo (cada 30 días, cada 6 meses) y uso (cada 1000 horas, cada 10000 km)
3. WHEN se cumple un disparador de mantenimiento, THE Gosyt_Platform SHALL generar automáticamente una Work_Order asignada según reglas predefinidas
4. THE Gosyt_Platform SHALL alertar al Manager 7 días antes de mantenimientos programados
5. IF un mantenimiento preventivo se pospone más de 15 días, THEN THE Gosyt_Platform SHALL escalar la alerta al Owner
6. THE Gosyt_Platform SHALL calcular tasa de cumplimiento de mantenimientos preventivos por período
7. THE Gosyt_Platform SHALL permitir pausar planes de mantenimiento cuando un activo está fuera de servicio
8. THE Gosyt_Platform SHALL vincular planes de mantenimiento a Maintenance_Contracts específicos y Facilities del cliente cuando aplique

### Requirement 18: Control de Inventario de Herramientas y Materiales

**User Story:** Como Manager, quiero controlar qué técnico tiene asignadas qué herramientas y materiales, para evitar pérdidas y optimizar la distribución de recursos.

#### Acceptance Criteria

1. THE Gosyt_Platform SHALL mantener un Tool_Inventory con stock actual por ubicación
2. THE Gosyt_Platform SHALL permitir asignar herramientas a técnicos con registro de fecha y responsable
3. WHEN un Field_Technician completa una orden, THE Mobile_App SHALL solicitar confirmación de materiales consumidos
4. THE Gosyt_Platform SHALL descontar automáticamente materiales consumidos del Tool_Inventory
5. WHEN el stock de un material cae por debajo del mínimo configurado, THE Gosyt_Platform SHALL generar una alerta de reabastecimiento
6. THE Gosyt_Platform SHALL generar reportes de consumo de materiales por técnico, tipo de orden y período
7. THE Gosyt_Platform SHALL permitir escanear códigos de barras de herramientas para check-in/check-out rápido

### Requirement 19: Gestión de Proyectos Internos con Múltiples Órdenes

**User Story:** Como Manager, quiero agrupar múltiples órdenes de trabajo bajo un proyecto interno, para gestionar iniciativas complejas con visibilidad consolidada.

#### Acceptance Criteria

1. THE Gosyt_Platform SHALL permitir crear un Internal_Project con nombre, descripción, fecha inicio y fecha fin estimada
2. THE Gosyt_Platform SHALL permitir vincular múltiples Internal_Work_Orders a un Internal_Project
3. THE Gosyt_Platform SHALL calcular progreso del proyecto basado en órdenes completadas vs totales
4. THE Gosyt_Platform SHALL mostrar vista Gantt con dependencias entre órdenes del proyecto
5. WHEN una orden crítica del proyecto se retrasa, THE Gosyt_Platform SHALL recalcular fecha de fin estimada del proyecto
6. THE Gosyt_Platform SHALL permitir asignar presupuesto al proyecto y rastrear costos acumulados
7. THE Gosyt_Platform SHALL generar reportes ejecutivos de proyecto con KPIs (progreso, presupuesto, desviaciones)

### Requirement 20: Reportes de Productividad y Eficiencia Operacional

**User Story:** Como Owner, quiero analizar la productividad de mis operaciones internas con métricas específicas, para identificar oportunidades de mejora y optimización de recursos.

#### Acceptance Criteria

1. THE Analytics_Engine SHALL calcular tiempo promedio de resolución por tipo de orden interna
2. THE Analytics_Engine SHALL calcular tasa de utilización de técnicos (tiempo trabajando vs tiempo disponible)
3. THE Analytics_Engine SHALL identificar activos con mayor frecuencia de fallas y costo de mantenimiento
4. THE Analytics_Engine SHALL calcular costo por hora de operación por técnico incluyendo salario, herramientas y materiales
5. THE Analytics_Engine SHALL comparar tiempo real vs tiempo estimado por tipo de orden para mejorar estimaciones futuras
6. THE Analytics_Engine SHALL generar reportes de cumplimiento de SLA internos por área o departamento
7. THE Analytics_Engine SHALL identificar cuellos de botella en procesos internos basado en tiempos de espera entre órdenes

### Requirement 21: Gestión de Contratos de Mantenimiento Recurrente

**User Story:** Como Owner de una empresa de mantenimiento locativo, quiero gestionar contratos recurrentes con clientes corporativos incluyendo SLA y alcance de servicios, para garantizar cumplimiento contractual y facturación correcta.

#### Acceptance Criteria

1. THE Gosyt_Platform SHALL permitir crear un Maintenance_Contract vinculado a un cliente con fecha inicio, fecha fin y renovación automática opcional
2. THE Gosyt_Platform SHALL permitir definir Service_Level_Agreement por tipo de servicio dentro del contrato (tiempo de respuesta, tiempo de resolución, disponibilidad)
3. THE Gosyt_Platform SHALL permitir especificar alcance de servicios incluidos y excluidos en el contrato
4. THE Gosyt_Platform SHALL vincular múltiples Facilities a un mismo Maintenance_Contract
5. WHEN se crea una Work_Order para una Facility con contrato activo, THE Gosyt_Platform SHALL validar automáticamente si el servicio está cubierto por el contrato
6. THE Gosyt_Platform SHALL calcular tasa de cumplimiento de SLA por contrato y generar alertas cuando se incumplan compromisos
7. THE Gosyt_Platform SHALL generar reportes mensuales de servicios prestados por contrato para facturación y auditoría
8. WHEN un Maintenance_Contract está próximo a vencer (30 días), THE Gosyt_Platform SHALL alertar al Owner para gestionar renovación

### Requirement 22: Inspecciones Programadas con Checklists Digitales

**User Story:** Como Field_Technician de mantenimiento locativo, quiero realizar inspecciones periódicas usando checklists digitales en mi móvil, para documentar hallazgos y generar reportes automáticamente.

#### Acceptance Criteria

1. THE Gosyt_Platform SHALL permitir crear plantillas de Inspection con checklists personalizables por tipo de instalación o equipo
2. THE Gosyt_Platform SHALL soportar diferentes tipos de ítems en checklist (verificación sí/no, selección múltiple, valor numérico, foto obligatoria, comentario)
3. WHEN se programa una Inspection, THE Gosyt_Platform SHALL generar automáticamente una Work_Order con el checklist asignado
4. THE Mobile_App SHALL permitir al Field_Technician completar el checklist offline con validaciones en tiempo real
5. WHEN un ítem del checklist falla o está fuera de rango, THE Mobile_App SHALL solicitar foto y comentario obligatorio
6. THE Mobile_App SHALL calcular score de cumplimiento de la inspección automáticamente basado en ítems aprobados vs totales
7. WHEN se completa una Inspection, THE Gosyt_Platform SHALL generar un Compliance_Report en PDF con fotos, hallazgos y recomendaciones
8. THE Gosyt_Platform SHALL permitir enviar el Compliance_Report automáticamente al Property_Manager por email

### Requirement 23: Gestión de Múltiples Propiedades por Cliente

**User Story:** Como Manager de mantenimiento locativo, quiero gestionar múltiples propiedades de un mismo cliente corporativo con visibilidad consolidada, para coordinar servicios eficientemente y generar reportes corporativos.

#### Acceptance Criteria

1. THE Gosyt_Platform SHALL permitir registrar múltiples Facilities por cliente con información detallada (dirección, tipo, área, contacto local)
2. THE Gosyt_Platform SHALL permitir asignar un Property_Manager como contacto principal por Facility
3. THE Gosyt_Platform SHALL mostrar vista consolidada de todas las órdenes activas de un cliente agrupadas por Facility
4. THE Gosyt_Platform SHALL calcular métricas agregadas por cliente (órdenes totales, tiempo promedio de resolución, tasa de cumplimiento de SLA)
5. THE Gosyt_Platform SHALL permitir clonar configuraciones de mantenimiento preventivo de una Facility a otras del mismo cliente
6. THE Real_Time_Dashboard SHALL permitir filtrar técnicos y órdenes por cliente y Facility específica
7. THE Analytics_Engine SHALL generar reportes ejecutivos consolidados por cliente incluyendo todas sus Facilities
8. THE Gosyt_Platform SHALL permitir al Property_Manager acceder a un portal con visibilidad de todas las Facilities bajo su responsabilidad

### Requirement 24: Reportes de Cumplimiento Normativo y Certificaciones

**User Story:** Como Owner de mantenimiento locativo, quiero generar reportes de cumplimiento normativo y gestionar certificaciones de equipos, para demostrar a clientes corporativos que cumplimos con regulaciones de seguridad.

#### Acceptance Criteria

1. THE Gosyt_Platform SHALL permitir registrar normativas aplicables por tipo de equipo o instalación (NOM, NFPA, ISO, regulaciones locales)
2. THE Gosyt_Platform SHALL vincular cada Certification a un equipo específico con fecha de emisión, fecha de vencimiento y entidad certificadora
3. WHEN una Certification está próxima a vencer (60 días), THE Gosyt_Platform SHALL generar automáticamente una Work_Order de recertificación
4. THE Gosyt_Platform SHALL permitir adjuntar documentos escaneados de certificados y reportes de inspección oficial
5. THE Gosyt_Platform SHALL generar Compliance_Reports que incluyan estado de certificaciones vigentes, vencidas y próximas a vencer por Facility
6. THE Gosyt_Platform SHALL calcular tasa de cumplimiento normativo por cliente y Facility
7. THE Gosyt_Platform SHALL permitir al Property_Manager descargar certificados vigentes desde el Customer_Portal
8. THE Gosyt_Platform SHALL alertar al Owner cuando una certificación vence sin renovación para gestionar riesgo legal

### Requirement 25: Gestión de Garantías y Seguros de Equipos

**User Story:** Como Manager de mantenimiento locativo, quiero controlar garantías y seguros de equipos instalados en propiedades de clientes, para aprovechar coberturas y evitar gastos innecesarios.

#### Acceptance Criteria

1. THE Gosyt_Platform SHALL permitir registrar Equipment_Warranty por equipo con proveedor, fecha inicio, fecha fin y condiciones de cobertura
2. THE Gosyt_Platform SHALL vincular pólizas de seguro a Facilities con número de póliza, aseguradora, cobertura y vigencia
3. WHEN se crea una Work_Order para reparación de un equipo, THE Gosyt_Platform SHALL verificar automáticamente si existe Equipment_Warranty vigente
4. IF existe Equipment_Warranty vigente, THEN THE Gosyt_Platform SHALL alertar al Manager y sugerir contactar al proveedor antes de realizar reparación
5. THE Gosyt_Platform SHALL registrar reclamos de garantía con número de caso, fecha y estado (pendiente, aprobado, rechazado)
6. THE Gosyt_Platform SHALL calcular ahorro generado por uso de garantías y seguros por período
7. WHEN una Equipment_Warranty está próxima a vencer (90 días), THE Gosyt_Platform SHALL alertar al Property_Manager para evaluar extensión de garantía
8. THE Gosyt_Platform SHALL generar reportes de equipos sin garantía vigente por Facility para gestión de riesgo

### Requirement 26: Gestión Masiva de Empleados con Integración RRHH

**User Story:** Como Owner o Manager, quiero gestionar empleados de forma masiva mediante plantillas Excel y API REST, para escalar rápidamente mi equipo sin procesos manuales repetitivos.

#### Acceptance Criteria

1. THE Gosyt_Platform SHALL generar una Excel_Template predefinida con columnas obligatorias (nombre, apellido, email, teléfono, rol) y opcionales (especialización, zona asignada, turno)
2. THE Gosyt_Platform SHALL permitir al Owner o Manager descargar la Excel_Template desde el panel de administración
3. THE Gosyt_Platform SHALL permitir cargar un archivo Excel con múltiples empleados para crear registros en batch mediante Employee_Bulk_Upload
4. THE Gosyt_Platform SHALL permitir cargar un archivo Excel con empleados existentes para actualizar datos masivamente
5. WHEN se procesa un Employee_Bulk_Upload, THE Gosyt_Platform SHALL validar emails duplicados, roles válidos, campos obligatorios y formato de datos
6. IF existen errores de validación, THEN THE Gosyt_Platform SHALL generar un Bulk_Validation_Report detallado indicando fila, columna y tipo de error
7. THE Gosyt_Platform SHALL permitir registro manual individual de empleados mediante formulario web con validaciones en tiempo real
8. THE Gosyt_Platform SHALL proporcionar una HR_Integration_API REST para integración con sistemas externos de recursos humanos
9. WHEN se crea un empleado exitosamente, THE Gosyt_Platform SHALL generar credenciales temporales automáticamente
10. THE Gosyt_Platform SHALL enviar credenciales temporales por email al empleado con instrucciones de primer acceso
11. WHERE la carga masiva falla parcialmente, THE Gosyt_Platform SHALL procesar registros válidos y reportar errores específicos por registro fallido
12. THE HR_Integration_API SHALL soportar autenticación mediante API keys y OAuth 2.0 para escalabilidad futura

### Requirement 27: Sistema de Suscripciones y Planes de Precios

**User Story:** Como Owner, quiero gestionar la suscripción de mi empresa con diferentes planes de precios y límites de técnicos, para escalar mi operación según mis necesidades y presupuesto.

#### Acceptance Criteria

1. THE Gosyt_Platform SHALL ofrecer un Trial_Period de 20 días con acceso completo a todas las funcionalidades sin requerir tarjeta de crédito
2. THE Gosyt_Platform SHALL ofrecer tres planes de suscripción: Plan Básico ($70 USD / $301,000 COP mensuales, hasta 15 técnicos), Plan Pro ($140 USD / $602,000 COP mensuales, hasta 30 técnicos), Plan Enterprise ($380 USD / $1,634,000 COP mensuales, técnicos ilimitados)
3. THE Gosyt_Platform SHALL permitir al Owner seleccionar frecuencia de pago mensual, semestral o anual con descuentos aplicados (10-15% semestral, 20-25% anual)
4. WHEN una empresa se registra por primera vez, THE Gosyt_Platform SHALL activar automáticamente el Trial_Period de 20 días
5. WHEN el Trial_Period está próximo a vencer (7 días antes), THE Gosyt_Platform SHALL notificar al Owner por email y en la plataforma para seleccionar un plan de pago
6. WHEN el Trial_Period vence sin selección de plan, THE Gosyt_Platform SHALL bloquear el acceso a la plataforma mostrando pantalla de renovación
7. THE Gosyt_Platform SHALL validar mediante middleware que la empresa tiene Subscription activa antes de permitir acceso a funcionalidades
8. WHEN un Owner intenta agregar un técnico que excede el Plan_Limit de su plan actual, THE Gosyt_Platform SHALL bloquear la acción y sugerir upgrade al siguiente plan
9. THE Gosyt_Platform SHALL permitir al Owner hacer upgrade de plan en cualquier momento con aplicación inmediata y prorrateo del pago
10. THE Gosyt_Platform SHALL permitir al Owner hacer downgrade de plan con aplicación al final del período de facturación actual
11. WHEN una Subscription está próxima a vencer (7 días antes), THE Gosyt_Platform SHALL notificar al Owner para renovar suscripción
12. WHEN una Subscription vence sin renovación, THE Gosyt_Platform SHALL bloquear acceso a la plataforma y mostrar pantalla de renovación con opciones de pago
13. THE Gosyt_Platform SHALL mostrar en el dashboard del Owner información clara de su plan actual, técnicos utilizados vs límite, fecha de vencimiento y próximo pago
14. THE Gosyt_Platform SHALL generar facturas automáticamente por cada pago de suscripción con desglose de plan, descuentos aplicados e impuestos
15. THE Gosyt_Platform SHALL mantener historial completo de suscripciones, cambios de plan y pagos por empresa para auditoría
16. WHERE el Owner configura pago recurrente, THE Gosyt_Platform SHALL procesar automáticamente la renovación 3 días antes del vencimiento
