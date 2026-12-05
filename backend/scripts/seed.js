const dotenv = require('dotenv');
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const User = require('../models/User');
const SportCategory = require('../models/SportCategory');
const Venue = require('../models/Venue');
const Event = require('../models/Event');
const Team = require('../models/Team');
const TeamMember = require('../models/TeamMember');
const Registration = require('../models/Registration');
const Match = require('../models/Match');
const Announcement = require('../models/Announcement');
const Notification = require('../models/Notification');
const ActivityLog = require('../models/ActivityLog');

dotenv.config();

const daysFromNow = (days) => {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d;
};

const seedDatabase = async () => {
  try {
    await connectDB();

    // Clear existing collections
    await Promise.all([
      User.deleteMany({}),
      SportCategory.deleteMany({}),
      Venue.deleteMany({}),
      Event.deleteMany({}),
      Team.deleteMany({}),
      TeamMember.deleteMany({}),
      Registration.deleteMany({}),
      Match.deleteMany({}),
      Announcement.deleteMany({}),
      Notification.deleteMany({}),
      ActivityLog.deleteMany({}),
    ]);

    console.log('Cleared existing database collections.');

    // 1. Users (1 Admin, 3 Coordinators, 16 Students)
    const admin = await User.create({
      name: 'Dr. Vikramaditya Rao',
      email: 'admin@usems.edu',
      password: 'Password@123',
      role: 'admin',
      department: 'Department of Physical Education',
      phone: '+91 98100 10001',
      bio: 'Director of University Athletics & Sports Administration.',
    });

    const coordinators = await User.create([
      {
        name: 'Coach Arjun Mehta',
        email: 'coordinator1@usems.edu',
        password: 'Password@123',
        role: 'coordinator',
        department: 'Athletics & Field Sports',
        phone: '+91 98100 20001',
        bio: 'Senior Cricket and Football tournament coordinator.',
      },
      {
        name: 'Prof. Neha Kulkarni',
        email: 'coordinator2@usems.edu',
        password: 'Password@123',
        role: 'coordinator',
        department: 'Indoor Courts & Racquet Sports',
        phone: '+91 98100 20002',
        bio: 'Coordinator for Basketball, Badminton, and Table Tennis.',
      },
      {
        name: 'Coach Rohan Deshmukh',
        email: 'coordinator3@usems.edu',
        password: 'Password@123',
        role: 'coordinator',
        department: 'Track, Volleyball & Mind Sports',
        phone: '+91 98100 20003',
        bio: 'Coordinator for Athletics, Volleyball, and Inter-Faculty Chess.',
      },
    ]);

    const studentProfiles = [
      { name: 'Aarav Sharma', dept: 'Computer Science', year: '3rd Year', sid: 'UNI2024CS01' },
      { name: 'Priya Nair', dept: 'Electronics', year: '2nd Year', sid: 'UNI2025EC02' },
      { name: 'Kabir Verma', dept: 'Mechanical', year: '4th Year', sid: 'UNI2023ME03' },
      { name: 'Ananya Iyer', dept: 'Computer Science', year: '2nd Year', sid: 'UNI2025CS04' },
      { name: 'Siddharth Joshi', dept: 'Civil Engineering', year: '3rd Year', sid: 'UNI2024CE05' },
      { name: 'Meera Krishnan', dept: 'Biotechnology', year: '1st Year', sid: 'UNI2026BT06' },
      { name: 'Rohan Kapoor', dept: 'Information Tech', year: '3rd Year', sid: 'UNI2024IT07' },
      { name: 'Diya Patel', dept: 'Management', year: '2nd Year', sid: 'UNI2025MG08' },
      { name: 'Aditya Malhotra', dept: 'Computer Science', year: '4th Year', sid: 'UNI2023CS09' },
      { name: 'Ishita Banerjee', dept: 'Architecture', year: '3rd Year', sid: 'UNI2024AR10' },
      { name: 'Varun Reddy', dept: 'Mechanical', year: '2nd Year', sid: 'UNI2025ME11' },
      { name: 'Sneha Kulkarni', dept: 'Electronics', year: '4th Year', sid: 'UNI2023EC12' },
      { name: 'Karan Gill', dept: 'Information Tech', year: '1st Year', sid: 'UNI2026IT13' },
      { name: 'Tanvi Deshpande', dept: 'Computer Science', year: '3rd Year', sid: 'UNI2024CS14' },
      { name: 'Nikhil Menon', dept: 'Civil Engineering', year: '2nd Year', sid: 'UNI2025CE15' },
      { name: 'Riya Chatterjee', dept: 'Management', year: '1st Year', sid: 'UNI2026MG16' },
    ];

    const students = [];
    for (let i = 0; i < studentProfiles.length; i++) {
      const p = studentProfiles[i];
      const s = await User.create({
        name: p.name,
        email: `student${i + 1}@usems.edu`,
        password: 'Password@123',
        role: 'student',
        studentId: p.sid,
        department: p.dept,
        year: p.year,
        phone: `+91 98200 ${String(10000 + i).slice(-5)}`,
        bio: `${p.year} student in ${p.dept}. Active university athlete.`,
      });
      students.push(s);
    }

    // 2. Sports Categories (8 realistic sports)
    const categories = await SportCategory.create([
      {
        name: 'Cricket',
        description: 'Inter-department T20 and 15-over leather/tennis ball tournaments.',
        scoringType: 'runs_wickets',
        minTeamSize: 11,
        maxTeamSize: 15,
      },
      {
        name: 'Football',
        description: '11-a-side and 7-a-side university turf & grass championships.',
        scoringType: 'goals',
        minTeamSize: 7,
        maxTeamSize: 16,
      },
      {
        name: 'Basketball',
        description: '5v5 full-court and 3v3 half-court indoor arena competitions.',
        scoringType: 'points',
        minTeamSize: 5,
        maxTeamSize: 12,
      },
      {
        name: 'Volleyball',
        description: 'Best-of-3 and best-of-5 sets collegiate volleyball league.',
        scoringType: 'sets',
        minTeamSize: 6,
        maxTeamSize: 12,
      },
      {
        name: 'Badminton',
        description: 'Singles and doubles knockout championships on synthetic courts.',
        scoringType: 'sets',
        minTeamSize: 1,
        maxTeamSize: 2,
      },
      {
        name: 'Table Tennis',
        description: 'Fast-paced 11-point best-of-5 singles and doubles matches.',
        scoringType: 'sets',
        minTeamSize: 1,
        maxTeamSize: 2,
      },
      {
        name: 'Athletics',
        description: 'Track sprints, relays, long jump, and endurance events.',
        scoringType: 'time_distance',
        minTeamSize: 1,
        maxTeamSize: 4,
      },
      {
        name: 'Chess',
        description: 'FIDE-rated rapid and blitz Swiss-system university tournaments.',
        scoringType: 'win_loss',
        minTeamSize: 1,
        maxTeamSize: 4,
      },
    ]);

    const catMap = {};
    categories.forEach((c) => {
      catMap[c.name] = c;
    });

    // 3. Venues (6 venues)
    const venues = await Venue.create([
      {
        name: 'Main University Stadium',
        location: 'North Campus Athletic Complex',
        capacity: 2500,
        sportCompatibility: ['Cricket', 'Football', 'Athletics'],
        facilities: ['Floodlights', 'Electronic Scoreboard', 'Medical Bay', 'Locker Rooms'],
        availabilityStatus: 'available',
        description: 'Premier outdoor grass field with 400m synthetic athletics track.',
      },
      {
        name: 'Indoor Sports Arena',
        location: 'Central Student Activity Center',
        capacity: 1200,
        sportCompatibility: ['Basketball', 'Volleyball', 'Badminton'],
        facilities: ['Maple Hardwood Floor', 'Air Conditioning', 'Digital Shot Clock', 'Spectator Gallery'],
        availabilityStatus: 'available',
        description: 'Multi-purpose climate-controlled indoor court facility.',
      },
      {
        name: 'Badminton & TT Pavilion',
        location: 'East Wing Recreation Hall',
        capacity: 400,
        sportCompatibility: ['Badminton', 'Table Tennis'],
        facilities: ['6 BWF Synthetic Courts', '8 ITTF Tables', 'Anti-Glare Lighting'],
        availabilityStatus: 'available',
        description: 'Dedicated racquet sports pavilion with international standard flooring.',
      },
      {
        name: 'AstroTurf Football Ground',
        location: 'West Campus Sports Zone',
        capacity: 800,
        sportCompatibility: ['Football'],
        facilities: ['FIFA-grade Turf', 'Dugouts', 'Night Floodlights'],
        availabilityStatus: 'available',
        description: 'All-weather artificial turf pitch for evening league fixtures.',
      },
      {
        name: 'Academic Block Seminar Hall B',
        location: 'Main Academic Building, 2nd Floor',
        capacity: 180,
        sportCompatibility: ['Chess'],
        facilities: ['Digital Chess Clocks', 'Quiet Zone', 'Projector Leaderboard'],
        availabilityStatus: 'available',
        description: 'Sound-insulated hall configured for mind sports and rapid chess.',
      },
      {
        name: 'South Campus Practice Oval',
        location: 'South Hostel Road',
        capacity: 500,
        sportCompatibility: ['Cricket', 'Volleyball'],
        facilities: ['Practice Nets', 'Floodlights'],
        availabilityStatus: 'maintenance',
        description: 'Currently undergoing pitch resurfacing until next month.',
      },
    ]);

    // 4. Events (9 events)
    const events = await Event.create([
      {
        name: 'Inter-Department Cricket Premier League 2026',
        sportCategory: catMap['Cricket']._id,
        description: 'Annual T15 knockout and league cricket championship across all engineering and management departments.',
        eventType: 'team',
        registrationStartDate: daysFromNow(-10),
        registrationDeadline: daysFromNow(12),
        eventStartDate: daysFromNow(15),
        eventEndDate: daysFromNow(25),
        venue: venues[0]._id,
        maxParticipants: 24,
        eligibilityCriteria: 'Open to full-time undergraduate and postgraduate students with valid university ID.',
        rules: '15 overs per innings, powerplay in first 4 overs. White kit mandatory.',
        status: 'published',
        coordinator: coordinators[0]._id,
        createdBy: admin._id,
      },
      {
        name: 'Vice-Chancellor Cup Football Championship',
        sportCategory: catMap['Football']._id,
        description: 'Flagship 11-a-side inter-departmental football tournament under floodlights.',
        eventType: 'team',
        registrationStartDate: daysFromNow(-14),
        registrationDeadline: daysFromNow(7),
        eventStartDate: daysFromNow(10),
        eventEndDate: daysFromNow(20),
        venue: venues[3]._id,
        maxParticipants: 20,
        eligibilityCriteria: 'Enrolled students with medical fitness clearance.',
        rules: 'Two halves of 35 minutes each. Rolling substitutions up to 5 players.',
        status: 'published',
        coordinator: coordinators[0]._id,
        createdBy: admin._id,
      },
      {
        name: 'University Basketball Slam League',
        sportCategory: catMap['Basketball']._id,
        description: 'Fast-paced 5v5 full-court basketball league featuring men and women divisions.',
        eventType: 'team',
        registrationStartDate: daysFromNow(-20),
        registrationDeadline: daysFromNow(-2),
        eventStartDate: daysFromNow(-1),
        eventEndDate: daysFromNow(6),
        venue: venues[1]._id,
        maxParticipants: 16,
        eligibilityCriteria: 'Valid student ID and indoor non-marking court shoes required.',
        rules: 'FIBA 4x10 minute quarters with 24-second shot clock.',
        status: 'ongoing',
        coordinator: coordinators[1]._id,
        createdBy: admin._id,
      },
      {
        name: 'Spring Smash Badminton Open (Singles)',
        sportCategory: catMap['Badminton']._id,
        description: 'Open university singles badminton championship played on BWF-approved synthetic courts.',
        eventType: 'individual',
        registrationStartDate: daysFromNow(-5),
        registrationDeadline: daysFromNow(14),
        eventStartDate: daysFromNow(18),
        eventEndDate: daysFromNow(21),
        venue: venues[2]._id,
        maxParticipants: 48,
        eligibilityCriteria: 'Open to all university students across all years.',
        rules: 'Best of 3 games to 21 points (rally scoring). Yonex feather shuttles provided.',
        status: 'published',
        coordinator: coordinators[1]._id,
        createdBy: admin._id,
      },
      {
        name: 'Campus Table Tennis Masters',
        sportCategory: catMap['Table Tennis']._id,
        description: 'Competitive singles table tennis tournament with group stage followed by knockout rounds.',
        eventType: 'individual',
        registrationStartDate: daysFromNow(-6),
        registrationDeadline: daysFromNow(9),
        eventStartDate: daysFromNow(12),
        eventEndDate: daysFromNow(14),
        venue: venues[2]._id,
        maxParticipants: 32,
        eligibilityCriteria: 'All registered students. Bring personal paddle if preferred.',
        rules: 'Best of 5 sets, 11 points per set.',
        status: 'published',
        coordinator: coordinators[1]._id,
        createdBy: admin._id,
      },
      {
        name: 'Inter-Hostel Volleyball Cup',
        sportCategory: catMap['Volleyball']._id,
        description: 'High-energy 6v6 volleyball tournament between hostel and academic wings.',
        eventType: 'team',
        registrationStartDate: daysFromNow(-8),
        registrationDeadline: daysFromNow(16),
        eventStartDate: daysFromNow(20),
        eventEndDate: daysFromNow(24),
        venue: venues[1]._id,
        maxParticipants: 18,
        eligibilityCriteria: 'Minimum 6 players per registered team.',
        rules: 'Best of 3 sets to 25 points (deciding set to 15).',
        status: 'published',
        coordinator: coordinators[2]._id,
        createdBy: admin._id,
      },
      {
        name: 'Annual Track & Field Meet (100m & 400m)',
        sportCategory: catMap['Athletics']._id,
        description: 'University athletics trials and finals for 100m sprint, 400m dash, and long jump.',
        eventType: 'individual',
        registrationStartDate: daysFromNow(-3),
        registrationDeadline: daysFromNow(20),
        eventStartDate: daysFromNow(25),
        eventEndDate: daysFromNow(26),
        venue: venues[0]._id,
        maxParticipants: 60,
        eligibilityCriteria: 'Open to all students. Track spikes optional.',
        rules: 'IAAF standard track rules and electronic timing.',
        status: 'published',
        coordinator: coordinators[2]._id,
        createdBy: admin._id,
      },
      {
        name: 'Winter Rapid Chess Classic 2026',
        sportCategory: catMap['Chess']._id,
        description: '7-round Swiss system rapid chess championship (15+10 time control).',
        eventType: 'individual',
        registrationStartDate: daysFromNow(-30),
        registrationDeadline: daysFromNow(-12),
        eventStartDate: daysFromNow(-10),
        eventEndDate: daysFromNow(-9),
        venue: venues[4]._id,
        maxParticipants: 40,
        eligibilityCriteria: 'Open to all university students and research scholars.',
        rules: 'FIDE rapid rules, touch-move strictly enforced.',
        status: 'completed',
        coordinator: coordinators[2]._id,
        createdBy: admin._id,
      },
      {
        name: 'Monsoon 7-a-Side Football Invitational',
        sportCategory: catMap['Football']._id,
        description: 'Upcoming invitational 7-a-side tournament (currently in planning).',
        eventType: 'team',
        registrationStartDate: daysFromNow(25),
        registrationDeadline: daysFromNow(40),
        eventStartDate: daysFromNow(45),
        eventEndDate: daysFromNow(50),
        venue: venues[3]._id,
        maxParticipants: 16,
        eligibilityCriteria: 'Departmental teams only.',
        rules: '20-minute halves.',
        status: 'draft',
        coordinator: coordinators[0]._id,
        createdBy: admin._id,
      },
    ]);

    // 5. Teams (6 teams) + TeamMembers
    const teams = await Team.create([
      {
        name: 'CS Titans XI',
        sportCategory: catMap['Cricket']._id,
        event: events[0]._id,
        captain: students[0]._id,
        maxSize: 15,
        description: 'Computer Science departmental cricket squad.',
        createdBy: admin._id,
      },
      {
        name: 'Mech Strikers',
        sportCategory: catMap['Cricket']._id,
        event: events[0]._id,
        captain: students[2]._id,
        maxSize: 15,
        description: 'Mechanical Engineering cricket team.',
        createdBy: admin._id,
      },
      {
        name: 'Campus United FC',
        sportCategory: catMap['Football']._id,
        event: events[1]._id,
        captain: students[4]._id,
        maxSize: 16,
        description: 'Civil & Architecture combined football club.',
        createdBy: admin._id,
      },
      {
        name: 'Tech Hawks FC',
        sportCategory: catMap['Football']._id,
        event: events[1]._id,
        captain: students[6]._id,
        maxSize: 16,
        description: 'IT & CS varsity football squad.',
        createdBy: admin._id,
      },
      {
        name: 'Hoops Mavericks',
        sportCategory: catMap['Basketball']._id,
        event: events[2]._id,
        captain: students[8]._id,
        maxSize: 10,
        description: 'Defending university basketball champions.',
        createdBy: admin._id,
      },
      {
        name: 'Net Ninjas',
        sportCategory: catMap['Basketball']._id,
        event: events[2]._id,
        captain: students[10]._id,
        maxSize: 10,
        description: 'Fast-break specialists from Mechanical & ECE.',
        createdBy: admin._id,
      },
    ]);

    const memberships = [
      { team: teams[0]._id, user: students[0]._id, role: 'captain', status: 'approved' },
      { team: teams[0]._id, user: students[3]._id, role: 'player', status: 'approved' },
      { team: teams[0]._id, user: students[8]._id, role: 'player', status: 'approved' },
      { team: teams[0]._id, user: students[13]._id, role: 'player', status: 'pending' },

      { team: teams[1]._id, user: students[2]._id, role: 'captain', status: 'approved' },
      { team: teams[1]._id, user: students[10]._id, role: 'player', status: 'approved' },
      { team: teams[1]._id, user: students[11]._id, role: 'player', status: 'approved' },

      { team: teams[2]._id, user: students[4]._id, role: 'captain', status: 'approved' },
      { team: teams[2]._id, user: students[9]._id, role: 'player', status: 'approved' },
      { team: teams[2]._id, user: students[14]._id, role: 'player', status: 'approved' },

      { team: teams[3]._id, user: students[6]._id, role: 'captain', status: 'approved' },
      { team: teams[3]._id, user: students[0]._id, role: 'player', status: 'approved' },
      { team: teams[3]._id, user: students[12]._id, role: 'player', status: 'approved' },

      { team: teams[4]._id, user: students[8]._id, role: 'captain', status: 'approved' },
      { team: teams[4]._id, user: students[1]._id, role: 'player', status: 'approved' },
      { team: teams[4]._id, user: students[5]._id, role: 'player', status: 'approved' },

      { team: teams[5]._id, user: students[10]._id, role: 'captain', status: 'approved' },
      { team: teams[5]._id, user: students[7]._id, role: 'player', status: 'approved' },
      { team: teams[5]._id, user: students[15]._id, role: 'player', status: 'pending' },
    ];
    await TeamMember.create(memberships);

    // 6. Registrations across different statuses
    const regDocs = [
      { event: events[0]._id, student: students[0]._id, team: teams[0]._id, registrationType: 'team', status: 'approved', reviewedBy: admin._id, reviewedAt: daysFromNow(-3) },
      { event: events[0]._id, student: students[2]._id, team: teams[1]._id, registrationType: 'team', status: 'approved', reviewedBy: admin._id, reviewedAt: daysFromNow(-3) },
      { event: events[0]._id, student: students[3]._id, team: teams[0]._id, registrationType: 'team', status: 'pending' },
      { event: events[1]._id, student: students[4]._id, team: teams[2]._id, registrationType: 'team', status: 'approved', reviewedBy: coordinators[0]._id, reviewedAt: daysFromNow(-2) },
      { event: events[1]._id, student: students[6]._id, team: teams[3]._id, registrationType: 'team', status: 'pending' },
      { event: events[2]._id, student: students[8]._id, team: teams[4]._id, registrationType: 'team', status: 'approved', reviewedBy: coordinators[1]._id, reviewedAt: daysFromNow(-5) },
      { event: events[2]._id, student: students[10]._id, team: teams[5]._id, registrationType: 'team', status: 'approved', reviewedBy: coordinators[1]._id, reviewedAt: daysFromNow(-5) },
      { event: events[3]._id, student: students[1]._id, registrationType: 'individual', status: 'approved', reviewedBy: coordinators[1]._id, reviewedAt: daysFromNow(-1) },
      { event: events[3]._id, student: students[3]._id, registrationType: 'individual', status: 'pending' },
      { event: events[3]._id, student: students[5]._id, registrationType: 'individual', status: 'pending' },
      { event: events[3]._id, student: students[7]._id, registrationType: 'individual', status: 'rejected', rejectionReason: 'Incomplete medical clearance form', reviewedBy: admin._id, reviewedAt: daysFromNow(-1) },
      { event: events[4]._id, student: students[9]._id, registrationType: 'individual', status: 'approved', reviewedBy: admin._id, reviewedAt: daysFromNow(-2) },
      { event: events[4]._id, student: students[11]._id, registrationType: 'individual', status: 'pending' },
      { event: events[4]._id, student: students[12]._id, registrationType: 'individual', status: 'cancelled' },
      { event: events[6]._id, student: students[13]._id, registrationType: 'individual', status: 'approved', reviewedBy: coordinators[2]._id, reviewedAt: daysFromNow(-1) },
      { event: events[7]._id, student: students[0]._id, registrationType: 'individual', status: 'approved', reviewedBy: coordinators[2]._id, reviewedAt: daysFromNow(-15) },
      { event: events[7]._id, student: students[4]._id, registrationType: 'individual', status: 'approved', reviewedBy: coordinators[2]._id, reviewedAt: daysFromNow(-15) },
    ];
    await Registration.create(regDocs);

    // 7. Matches (Completed, Ongoing, Scheduled)
    await Match.create([
      {
        title: 'Basketball Opener: Mavericks vs Net Ninjas',
        sportCategory: catMap['Basketball']._id,
        event: events[2]._id,
        participantType: 'team',
        teamA: teams[4]._id,
        teamB: teams[5]._id,
        venue: venues[1]._id,
        matchDate: daysFromNow(-1),
        startTime: '16:00',
        endTime: '17:30',
        coordinator: coordinators[1]._id,
        status: 'completed',
        scoreA: 78,
        scoreB: 69,
        scoreDetails: 'Q1: 20-16 | Q2: 18-19 | Q3: 22-18 | Q4: 18-16',
        winnerSide: 'A',
        winnerName: 'Hoops Mavericks',
        resultSummary: 'Hoops Mavericks won by 9 points with strong 3rd quarter defense.',
      },
      {
        title: 'Chess Final: Aarav Sharma vs Siddharth Joshi',
        sportCategory: catMap['Chess']._id,
        event: events[7]._id,
        participantType: 'individual',
        playerA: students[0]._id,
        playerB: students[4]._id,
        venue: venues[4]._id,
        matchDate: daysFromNow(-9),
        startTime: '14:00',
        endTime: '15:00',
        coordinator: coordinators[2]._id,
        status: 'completed',
        scoreA: 1,
        scoreB: 0,
        scoreDetails: 'Sicilian Defense, 42 moves',
        winnerSide: 'A',
        winnerName: 'Aarav Sharma',
        resultSummary: 'Aarav Sharma clinched the Winter Rapid Chess title.',
      },
      {
        title: 'Basketball Semifinal: Net Ninjas vs Hoops Mavericks (Rematch)',
        sportCategory: catMap['Basketball']._id,
        event: events[2]._id,
        participantType: 'team',
        teamA: teams[5]._id,
        teamB: teams[4]._id,
        venue: venues[1]._id,
        matchDate: daysFromNow(2),
        startTime: '17:00',
        endTime: '18:30',
        coordinator: coordinators[1]._id,
        status: 'scheduled',
      },
      {
        title: 'Football League Fixture 1: Campus United vs Tech Hawks',
        sportCategory: catMap['Football']._id,
        event: events[1]._id,
        participantType: 'team',
        teamA: teams[2]._id,
        teamB: teams[3]._id,
        venue: venues[3]._id,
        matchDate: daysFromNow(11),
        startTime: '16:30',
        endTime: '18:00',
        coordinator: coordinators[0]._id,
        status: 'scheduled',
      },
      {
        title: 'Cricket League Match 1: CS Titans XI vs Mech Strikers',
        sportCategory: catMap['Cricket']._id,
        event: events[0]._id,
        participantType: 'team',
        teamA: teams[0]._id,
        teamB: teams[1]._id,
        venue: venues[0]._id,
        matchDate: daysFromNow(16),
        startTime: '09:00',
        endTime: '12:30',
        coordinator: coordinators[0]._id,
        status: 'scheduled',
      },
    ]);

    // 8. Announcements
    await Announcement.create([
      {
        title: 'Spring 2026 Inter-Department Sports Registrations Open',
        content: 'Registrations are now live for Cricket, Football, Badminton, Table Tennis, Volleyball, and Athletics. Ensure you submit your entries before each event deadline.',
        targetAudience: 'all',
        priority: 'important',
        isPublished: true,
        createdBy: admin._id,
      },
      {
        title: 'Basketball League Quarterfinals Schedule Released',
        content: 'All participating teams in the University Basketball Slam League must report 30 minutes prior to tip-off at the Indoor Sports Arena with valid student IDs.',
        targetAudience: 'students',
        event: events[2]._id,
        priority: 'normal',
        isPublished: true,
        createdBy: coordinators[1]._id,
      },
      {
        title: 'South Campus Practice Oval Maintenance Notice',
        content: 'Please note that the South Campus Practice Oval is under pitch resurfacing until further notice. All scheduled fixtures have been routed to the Main University Stadium.',
        targetAudience: 'all',
        priority: 'urgent',
        isPublished: true,
        createdBy: admin._id,
      },
    ]);

    // 9. Notifications for Student 1
    await Notification.create([
      {
        user: students[0]._id,
        title: 'Registration Approved',
        message: 'Your registration for "Inter-Department Cricket Premier League 2026" has been approved.',
        type: 'registration',
        link: '/student/registrations',
        isRead: false,
      },
      {
        user: students[0]._id,
        title: 'New Team Join Request',
        message: 'Tanvi Deshpande requested to join team "CS Titans XI".',
        type: 'team',
        link: '/student/teams',
        isRead: false,
      },
    ]);

    // 10. Activity Logs
    await ActivityLog.create([
      {
        user: admin._id,
        action: 'SEED_SYSTEM',
        entityType: 'System',
        description: 'Initialized USEMS database with demonstration sports events, teams, venues, and users.',
      },
      {
        user: coordinators[1]._id,
        action: 'SUBMIT_RESULT',
        entityType: 'Match',
        description: 'Recorded result for "Basketball Opener: Mavericks vs Net Ninjas": 78 - 69 (Winner: Hoops Mavericks)',
      },
    ]);

    console.log('USEMS Database Seeded Successfully!');
    console.log('Demo Accounts (Password: Password@123):');
    console.log('  Admin:       admin@usems.edu');
    console.log('  Coordinator: coordinator1@usems.edu');
    console.log('  Student:     student1@usems.edu');
    process.exit(0);
  } catch (error) {
    console.error('Seed Error:', error);
    process.exit(1);
  }
};

seedDatabase();
