const $TagKey = Java.loadClass('net.minecraft.tags.TagKey')
const $Registries = Java.loadClass('net.minecraft.core.registries.Registries')

const DUNGEON_QUESTS = {
	'C302000000000001': {
		name: 'Das vergessene Kloster',
		tag: 'verdant_flame:quest_monastery',
		structure: 'dungeons_arise:monastery'
	},
	'C402000000000001': {
		name: 'Infested Temple',
		tag: 'verdant_flame:quest_infested_temple',
		structure: 'dungeons_arise:infested_temple'
	},
	'C403000000000001': {
		name: 'Kisegi Sanctuary',
		tag: 'verdant_flame:quest_kisegi_sanctuary',
		structure: 'dungeons_arise:kisegi_sanctuary'
	},
	'C502000000000001': {
		name: 'Plague Asylum',
		tag: 'verdant_flame:quest_plague_asylum',
		structure: 'dungeons_arise:plague_asylum'
	},
	'C503000000000001': {
		name: 'Shiraz Palace',
		tag: 'verdant_flame:quest_shiraz_palace',
		structure: 'dungeons_arise:shiraz_palace'
	},
	'C504000000000001': {
		name: 'Keep Kayra',
		tag: 'verdant_flame:quest_keep_kayra',
		structure: 'dungeons_arise:keep_kayra'
	},
	'C602000000000001': {
		name: 'Foundry',
		tag: 'verdant_flame:quest_foundry',
		structure: 'dungeons_arise:foundry'
	},
	'C603000000000001': {
		name: 'Mining Complex',
		tag: 'verdant_flame:quest_mining_complex',
		structure: 'dungeons_arise:mining_complex'
	},
	'C604000000000001': {
		name: 'Mechanical Nest',
		tag: 'verdant_flame:quest_mechanical_nest',
		structure: 'dungeons_arise:mechanical_nest'
	}
}

FTBQuestsEvents.completed(event => {
	const quest = DUNGEON_QUESTS[event.object.codeString]
	if (!quest) return

	const members = event.onlineMembers
	let player = event.player
	if (!player && members.size() > 0) {
		player = members.get(0)
	}

	if (!player) {
		console.error(`[Verdant Flame] Quest ${event.object.codeString} completed without an active player.`)
		return
	}

	const level = player.level
	const structureTag = $TagKey.create($Registries.STRUCTURE, quest.tag)
	const found = level.findNearestMapStructure(structureTag, player.blockPosition(), 100, false)

	if (found == null) {
		player.tell(`Keine Struktur für „${quest.name}“ im Suchradius gefunden. Betritt den Dungeon und schließe die Quest dort ab.`)
		console.warn(`[Verdant Flame] Could not locate ${quest.structure} for quest ${event.object.codeString}.`)
		return
	}

	const position = found.getFirst()
	const dimension = String(level.dimension)
	const x = position.getX()
	const y = position.getY()
	const z = position.getZ()
	const recipients = []
	const recipientNames = new Set()

	for (let i = 0; i < members.size(); i++) {
		const member = members.get(i)
		const username = String(member.username)
		if (!recipientNames.has(username)) {
			recipientNames.add(username)
			recipients.push({ player: member, username: username })
		}
	}

	if (!recipientNames.has(String(player.username))) {
		recipients.push({ player: player, username: String(player.username) })
	}

	const command = `waypoint create "${quest.name}" ${dimension} ${x} ${y} ${z} green`
	for (const recipient of recipients) {
		const result = event.server.runCommandSilent(`${command} ${recipient.username} false`)
		if (result > 0) {
			recipient.player.tell(`JourneyMap-Wegpunkt „${quest.name}“ erstellt: ${x}, ${y}, ${z} (${dimension}).`)
		} else {
			recipient.player.tell(`Der Wegpunkt „${quest.name}“ konnte nicht erstellt werden. Dungeon-Koordinaten: ${x}, ${y}, ${z} (${dimension}).`)
			console.error(`[Verdant Flame] JourneyMap failed to create waypoint "${quest.name}" for ${recipient.username}.`)
		}
	}
})
