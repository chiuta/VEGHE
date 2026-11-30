# Înregistrează InfoPlist.strings (27 de limbi) în proiectul Xcode generat. Apelat din prepare-native.mjs; necesită gem-ul xcodeproj (vine cu CocoaPods).
require 'xcodeproj'
codes = ARGV
proj = Xcodeproj::Project.open('ios/App/App.xcodeproj')
target = proj.targets.find { |t| t.name == 'App' } or abort('țintă App negăsită')
group = proj.main_group['App'] or abort('grup App negăsit')
vg = group.new_variant_group('InfoPlist.strings')
codes.each { |c| r = vg.new_file("#{c}.lproj/InfoPlist.strings"); r.name = c }
target.resources_build_phase.add_file_reference(vg)
proj.root_object.known_regions = (proj.root_object.known_regions + codes).uniq
proj.save
puts "iOS: #{codes.length} limbi înregistrate în proiectul Xcode"
