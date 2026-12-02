# Plataforma de col·laboració – Banc de Sang i Teixits

## Descripció del projecte

Plataforma web de col·laboració entre el **Banc de Sang i Teixits (BST)** i empreses o organitzacions col·laboradores, desenvolupada amb l'objectiu de fomentar la donació de sang entre el públic jove i facilitar el relleu generacional dels donants a Catalunya.

L'aplicació permet a les empreses crear i gestionar campanyes de donació de sang amb incentius i recompenses per als donants. Cada campanya disposa d'una pàgina pública pròpia per difondre la iniciativa i facilitar l'accés a la reserva d'una cita de donació.

El Banc de Sang i Teixits disposa d'un panell d'administració des del qual pot revisar, aprovar o rebutjar les campanyes proposades per les empreses i consultar-ne els resultats.

## Posada en marxa

El fitxer Compose de l'arrel del repositori inicia els serveis necessaris:

- Base de dades PostgreSQL.
- API desenvolupada amb Spring Boot.
- Aplicació frontend desenvolupada amb TanStack Start.

Per iniciar el projecte localment:

```sh
cp .env.example .env
docker compose up --build
```

Un cop iniciats els serveis, es pot accedir a:

- **Frontend:** http://localhost:3000
- **API Backend:** http://localhost:8080

Les dades de PostgreSQL i els fitxers pujats al backend es conserven mitjançant volums Docker.

## Funcionalitats incloses en la demo

La demo implementa els principals fluxos de treball de la plataforma, diferenciant les funcionalitats de les empreses col·laboradores i les del personal administrador del Banc de Sang i Teixits.

### 1. Pàgina d'inici pública

- Presentació de la plataforma i de la proposta de col·laboració.
- Explicació del funcionament del servei.
- Presentació dels beneficis de participar en campanyes solidàries.
- Accés als formularis de registre i inici de sessió.

### 2. Registre i autenticació

- Registre de noves empreses col·laboradores.
- Introducció de les dades de l'entitat, persona de contacte, correu electrònic i contrasenya.
- Inici de sessió per accedir a l'àrea privada.
- Accessos directes a comptes de demostració per provar els diferents perfils.

### 3. Gestió de campanyes per a empreses

Les empreses col·laboradores disposen d'un panell privat des del qual poden:

- Consultar les seves pròpies campanyes.
- Cercar campanyes existents.
- Consultar-ne les dates i l'estat.
- Crear campanyes noves.
- Editar la informació de les campanyes existents.

La creació d'una campanya inclou tres blocs d'informació:

- **Informació de la campanya:** nom, empresa col·laboradora, dates de vigència i descripció.
- **Pàgina landing:** títol, contingut informatiu, imatge de fons, logotip i enllaç per reservar una cita de donació.
- **Recompensa:** missatge d'agraïment, descripció de l'incentiu i enllaç per reclamar-lo.

Les campanyes noves queden pendents de validació per part del Banc de Sang i Teixits.

### 4. Administració i validació de campanyes

El perfil d'administrador del BST permet:

- Consultar totes les campanyes de la plataforma.
- Revisar les propostes de les empreses col·laboradores.
- Aprovar o rebutjar campanyes.
- Consultar l'estat de cada campanya.
- Crear campanyes pròpies.

### 5. Pàgines públiques de campanya

Cada campanya disposa automàticament d'una pàgina pública (*landing page*) que inclou:

- Identificació visual de l'empresa col·laboradora i del Banc de Sang i Teixits.
- Informació i descripció de la campanya.
- Presentació destacada de la recompensa.
- Accés directe al portal oficial del BST per reservar una cita de donació.
- Informació útil per a les persones que volen donar sang per primera vegada.

### 6. Recompenses i codis QR

La plataforma incorpora un sistema de recompenses vinculat a les campanyes:

- Generació automàtica d'un codi QR per a cada campanya.
- Accés a la pàgina de recompensa mitjançant l'escaneig del QR.
- Visualització d'un missatge d'agraïment al donant.
- Accés a l'enllaç extern per reclamar l'incentiu ofert per l'empresa.
- Possibilitat de descarregar el codi QR en format PNG.
- Funcionalitat per simular l'escaneig del codi durant la demostració.

### 7. Estadístiques de campanya

Cada empresa pot consultar les estadístiques associades a les seves campanyes mitjançant un panell que mostra:

- Nombre total de visites a la pàgina de campanya.
- Nombre de clics per reservar una cita de donació.
- Nombre d'escanejos del codi QR.
- Nombre de clics a l'enllaç de la recompensa.
- Evolució temporal de les visites dels darrers 28 dies.

Aquestes dades permeten fer un seguiment de l'abast i del rendiment de les iniciatives.

## Perfils de demostració

La demo incorpora accessos ràpids per provar els dos tipus de perfil disponibles:

- **Empresa col·laboradora:** permet crear, consultar i editar campanyes pròpies, així com consultar-ne les estadístiques.
- **Administrador BST:** permet consultar totes les campanyes i gestionar-ne la validació.

Els accessos de demostració es poden trobar a les pantalles de registre i inici de sessió.

## Tecnologies utilitzades

- **Frontend:** TanStack Start.
- **Backend:** Spring Boot.
- **Base de dades:** PostgreSQL.
- **Contenidors:** Docker i Docker Compose.
- **Autenticació:** JWT.

## Configuració i seguretat

L'arxiu `.env.example` proporciona una configuració inicial per executar la demo, incloent-hi dades de demostració i accessos locals per als perfils d'empresa i administrador.

Cal tenir en compte que:

- Les credencials de demostració s'inclouen al paquet frontend.
- Cal desactivar la càrrega de dades de demostració i eliminar els valors `VITE_DEMO_*` abans de compartir o desplegar l'aplicació.
- La configuració de Docker Compose incorpora un secret JWT de reserva per al desenvolupament local.
- Abans d'un desplegament real, cal configurar un valor únic per a `JWT_SECRET` i modificar la contrasenya de la base de dades.
- La variable `VITE_API_URL` queda incorporada al paquet frontend durant la compilació. En desplegaments diferents de l'entorn local, cal configurar-hi l'adreça pública de l'API i tornar a compilar el frontend.

## Documentació addicional

Per obtenir més informació sobre la configuració i el funcionament de cada part del projecte, es poden consultar els documents següents:

- [Documentació del backend](backend/README.md)
- [Documentació del frontend](frontend/README.md)
