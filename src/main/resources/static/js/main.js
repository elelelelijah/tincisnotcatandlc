var board = undefined;
var players = [];
var playersById = {};
var playerId = -1;
var currentPlayerTurn = -2;
var openedPlayerTab = 0;
var gameSettings = {};
var tradeRates = {};
var gameStats = {};

// Actions to take when window initially loads
$(window).load(function () {
	// Enable tooltips and popovers
	$(function () {
		$('[data-toggle="tooltip"]').tooltip();
		$('[data-toggle="popover"]').popover();
	})

	$("#end-turn-btn").click(sendEndTurnAction);

	var href = window.location.pathname;
	if (href != "/home" && !document.cookie) {
		window.location = "/home"; // redirect to home
	}
});

// Mouse movement variables
var dragging = false;
var lastX;
var lastY;

// When mouse is pressed, start dragging mode and save current position
$(document).on("mousedown", "#board-viewport", function (event) {
	lastX = event.pageX;
	lastY = event.pageY;
	dragging = true;
	$(document).on("mousemove", "#board-viewport", onMouseMove);
});

// When mouse is moved, translate the board from last position
function onMouseMove(event) {
	if (dragging) {
		board.translate(event.pageX - lastX, event.pageY - lastY);
		lastX = event.pageX;
		lastY = event.pageY
	}
}

// When mouse is released, do final translate and leave dragging mode
$(document).on("mouseup mouseleave", "#board-viewport", function (event) {
	if (dragging) {
		dragging = false;
		board.translate(lastX - event.pageX, lastY - event.pageY);
		$(document).off("mousemove", "#board-viewport", onMouseMove);
	}
});

// When mouse is scrolled, scale board
$(document).on("wheel", "#board-viewport", function (event) {
	if (Math.abs(event.originalEvent.deltaY) > 0.01) {
		var deltaScale = event.originalEvent.deltaY > 0 ? 10 : -10;
		board.scale(deltaScale);
	}
});

/*
 * Adds a message to the message section.
 * @param message - displays a message in the current message section
 */
function addMessage(message) {
	var container = $("#message-container");
	container.empty();
	container.append("<div class='message-popup-animation'><h5>" + message + "</h5></div>");
	addToMessageHistory(message);
}

/*
 * Formats a number based on the current decimal/integer setting.
 * @param num - the number to format
 * @return the formatted number (as a string)
 */
function formatNumber(num) {
	if (gameSettings.isDecimal) {
		return num.toFixed(2);
	} else {
		return num.toFixed(0);
	}
}

/*
 * Finds the exchange rate from one resource to another.
 * @param toGive - the player's trade rates
 * @param toGet - the resource to get
 * @return the trade rate from toGive to toGet
 */
function getExchangeRate(toGive, toGet) {
	return tradeRates[toGive];
}

// Set up flashing tab message when it is your turn
var yourTurnDisplayed = false;
setInterval(function () {
	// Change tab title when it is your turn
	if (playerId === currentPlayerTurn) {
		if (!yourTurnDisplayed) {
			$("title").text("Catan : Your Turn");
			yourTurnDisplayed = true;
		} else {
			$("title").text("Catan : Play Game");
			yourTurnDisplayed = false;
		}
	} else {
		$("title").text("Catan : Play Game");
	}
}, 1000);

//////////////////////////////////////////
// Build Tab
//////////////////////////////////////////

var BUILD_MODE = {
	NONE: 0,
	SETTLEMENT: 1,
	CITY: 2,
	ROAD: 3
}
var currentMode = BUILD_MODE.NONE;

// Enter build settlement mode.
function enterSettlementMode() {
	exitBuildMode();
	currentMode = BUILD_MODE.SETTLEMENT;

	var btnElement = $("#settlement-build-btn");
	btnElement.off("click", enterSettlementMode);
	btnElement.click(exitSettlementMode);

	btnElement.removeClass("btn-default");
	btnElement.addClass("btn-danger");
	btnElement.val("Cancel Build");

	highlightSettlements();
}

// Exit build settlement mode
function exitSettlementMode() {
	currentMode = BUILD_MODE.NONE;

	var btnElement = $("#settlement-build-btn");
	btnElement.off("click", exitSettlementMode);
	btnElement.click(enterSettlementMode);

	btnElement.removeClass("btn-danger");
	btnElement.addClass("btn-default");
	btnElement.val("Build Settlement");

	unHighlightSettlements();
}

// Highlight all intersections that a settlement can be built on.
function highlightSettlements() {
	for (var i = 0; i < board.intersections.length; i++) {
		if (board.intersections[i].canBuildSettlement) {
			board.intersections[i].highlight();
		}
	}
}

// Unhighlight all highlighted intersections.
function unHighlightSettlements() {
	for (var i = 0; i < board.intersections.length; i++) {
		if (board.intersections[i].highlighted) {
			board.intersections[i].unHighlight();
		}
	}
}

// Enter build city mode.
function enterCityMode() {
	exitBuildMode();
	currentMode = BUILD_MODE.CITY;

	var btnElement = $("#city-build-btn");
	btnElement.off("click", enterCityMode);
	btnElement.click(exitCityMode);

	btnElement.removeClass("btn-default");
	btnElement.addClass("btn-danger");
	btnElement.val("Cancel Build");

	for (var i = 0; i < board.intersections.length; i++) {
		var intersect = board.intersections[i];
		if (intersect.building === BUILDING.SETTLEMENT && intersect.player.id === playerId) {
			board.intersections[i].highlight();
		}
	}
}

// Exit build city mode.
function exitCityMode() {
	currentMode = BUILD_MODE.NONE;

	var btnElement = $("#city-build-btn");
	btnElement.off("click", exitCityMode);
	btnElement.click(enterCityMode);

	btnElement.removeClass("btn-danger");
	btnElement.addClass("btn-default");
	btnElement.val("Build City");

	for (var i = 0; i < board.intersections.length; i++) {
		var intersect = board.intersections[i];
		if (intersect.building === BUILDING.SETTLEMENT
			&& intersect.player.id === playerId && intersect.highlighted) {
			board.intersections[i].unHighlight();
		}
	}
}

// Highlight all paths that roads can be built on.
function highlightRoads() {
	for (var i = 0; i < board.paths.length; i++) {
		if (board.paths[i].canBuildRoad) {
			board.paths[i].highlight();
		}
	}
}

// Unhighlight all highlighted paths.
function unHighlightRoads() {
	for (var i = 0; i < board.paths.length; i++) {
		if (board.paths[i].highlighted) {
			board.paths[i].unHighlight();
		}
	}
}

// Enter build road mode.
function enterRoadMode() {
	exitBuildMode();
	currentMode = BUILD_MODE.ROAD;

	var btnElement = $("#road-build-btn");
	btnElement.off("click", enterRoadMode);
	btnElement.click(exitRoadMode);

	btnElement.removeClass("btn-default");
	btnElement.addClass("btn-danger");
	btnElement.val("Cancel Build");

	highlightRoads();
}

// Exit build road mode.
function exitRoadMode() {
	currentMode = BUILD_MODE.NONE;

	var btnElement = $("#road-build-btn");
	btnElement.off("click", exitRoadMode);
	btnElement.click(enterRoadMode);

	btnElement.removeClass("btn-danger");
	btnElement.addClass("btn-default");
	btnElement.val("Build Road");

	unHighlightRoads();
}

// Exit the current build mode.
function exitBuildMode() {
	switch (currentMode) {
		case BUILD_MODE.SETTLEMENT:
			exitSettlementMode();
			break;
		case BUILD_MODE.CITY:
			exitCityMode();
			break;
		case BUILD_MODE.ROAD:
			exitRoadMode();
			break;
		default:
			break;
	}
	// ... and any knight / Cursed Catan build mode that is still open
	exitCKBuildModes();
}

// Set enter build mode handlers.
$("#settlement-build-btn").click(enterSettlementMode);
$("#city-build-btn").click(enterCityMode);
$("#road-build-btn").click(enterRoadMode);

// Exit build mode on the following actions
$("#players-tab-toggle").click(exitBuildMode);
$("#trade-tab-toggle").click(exitBuildMode);
$("#end-turn-btn").click(exitBuildMode);
$("#buy-dev-card-modal-open").click(exitBuildMode);
$("#knight-btn").click(exitBuildMode);
$("#year-of-plenty-btn").click(exitBuildMode);
$("#monopoly-btn").click(exitBuildMode);
$("#road-building-btn").click(exitBuildMode);

$("#dev-card-buy-btn").click(sendBuyDevCardAction);

//////////////////////////////////////////
// Monopoly Modal 
//////////////////////////////////////////

// Open the play monopoly modal.
function openMonopolyModal() {
	var selectedMonopolyResource = null;
	var selectedElement;

	$("#play-monopoly-btn").prop("disabled", true);

	$(".monopoly-circle").click(function (event) {
		var element = $(event.target);

		// Unhighlight previously selected resource, if one was previously selected
		if (selectedElement) {
			selectedElement.removeClass("highlighted-monopoly-circle");
		}

		// Highlight this resource
		selectedElement = element.parents(".monopoly-circle-container");
		selectedElement.addClass("highlighted-monopoly-circle");

		selectedMonopolyResource = selectedElement.attr("res");
		$("#play-monopoly-btn").prop("disabled", false);
	});

	$("#play-monopoly-btn").click(function (event) {
		if (selectedMonopolyResource) {
			sendPlayMonopolyAction(selectedMonopolyResource);
			$("#monopoly-modal").modal("hide");
		}
	});

	$("#monopoly-modal").on("hide.bs.modal", function (event) {
		// Clean up event handlers
		$(".monopoly-circle").off("click");
		$("#play-monopoly-btn").off("click");
		$("#monopoly-modal").off("hide.bs.modal");

		// Unhighlight previously selected resource, if one was previously selected
		if (selectedElement) {
			selectedElement.removeClass("highlighted-monopoly-circle");
		}
	});

	$("#monopoly-modal").modal("show");
}

// When the monopoly card button is clicked, display modal only if player has a monopoly card/
$("#monopoly-btn").click(function (event) {
	// Check that player had a monopoly card to play
	if (playersById[playerId].hand.monopoly <= 0) {
		addMessage("You don't have Monopoly");
		return;
	}

	openMonopolyModal();
});

//////////////////////////////////////////
// Year of Plenty Modal
//////////////////////////////////////////

// Calculate the currently input resources.
function calcYearOfPlentyResources() {
	var inputs = $(".yop-number");
	var num = 0;

	inputs.each(function (indx) {
		var text = $(this).val();
		num = num + ((text === "") ? 0 : parseFloat(text));
	});

	return num;
}

// When a number is input for year of plenty, change displayed values and possible cap input number.
$(".yop-number").change(function (event) {
	var oldVal = $(this).data("oldVal");
	var newVal = parseFloat(formatNumber(parseFloat($(this).val())));

	if (oldVal === undefined && calcYearOfPlentyResources() > 2) {
		$(this).val("0");
		$(this).data("oldVal", 0);
		return;
	}

	if (isNaN(newVal) || newVal < 0 || calcYearOfPlentyResources() > 2) {
		$(this).val(oldVal);
	} else {
		$(this).data("oldVal", newVal);
		$(this).val(newVal);
	}

	if (calcYearOfPlentyResources() === 2) {
		$("#play-yop-btn").prop("disabled", false);
	} else {
		$("#play-yop-btn").prop("disabled", true);
	}
});

// When year of plenty confirm button is clicked, check current selected resources and send request.
$("#play-yop-btn").click(function (event) {
	var resourcesSelected = calcYearOfPlentyResources();
	if (resourcesSelected === 2) {
		var foundFirst = false;
		var inputs = $(".yop-number");
		var resources = {};

		inputs.each(function (idx) {
			var num = parseFloat($(this).val());
			num = (num === num) ? num : 0;

			var res = $(this).attr("res");
			resources[res] = num;
		});

		sendPlayYearOfPlentyAction(resources);
		$("#year-of-plenty-modal").modal("hide");
	}
});

// When year of plenty card button is clicked, show year of plenty modal only if card is in hand.
$("#year-of-plenty-btn").click(function (event) {
	// Check that player actually year of plenty card to play
	if (playersById[playerId].hand.yearOfPlenty <= 0) {
		addMessage("You don't have Year of Plenty");
		return;
	}

	$("#year-of-plenty-modal").modal("show");
});

// When year of plenty modal is hidden, reset number inputs
$("#year-of-plenty-modal").on("hide.bs.modal", function () {
	$(".yop-number").val("");
});

//////////////////////////////////////////
// Discard Modal
//////////////////////////////////////////

// Calculate the current number of discarded cards in the input fields.
function calcNumDiscards() {
	var inputs = $(".discard-number");
	var num = 0;

	inputs.each(function (indx) {
		var text = $(this).val();
		num = num + ((text === "") ? 0 : parseFloat(text));
	});

	return -num;
}

/*
 * Enter the discard modal, setting up click handlers.
 * @param numToDiscard - the number of cards to discard
 */
function enterDiscardModal(numToDiscard) {
	$("#discard-modal").modal("show");
	$("#num-resources-to-discard").text(numToDiscard);
	$("#discard-btn").prop("disabled", true);

	$("#discard-number").data("oldVal", undefined);

	var playerHand = playersById[playerId].hand;
	var currHand = {
		brick: playerHand.brick,
		wood: playerHand.wood,
		ore: playerHand.ore,
		wheat: playerHand.wheat,
		sheep: playerHand.sheep
	};
	// C&K: include commodities in discard hand
	if (playerHand.paper !== undefined) {
		currHand.paper = playerHand.paper;
		currHand.cloth = playerHand.cloth;
		currHand.coin = playerHand.coin;
		$(".ck-discard-commodities").show();
	} else {
		$(".ck-discard-commodities").hide();
	}
	// Cursed Catan: include coal, concrete and uranium in the discard hand
	if (playerHand.coal !== undefined) {
		currHand.coal = playerHand.coal;
		currHand.concrete = playerHand.concrete;
		currHand.uranium = playerHand.uranium;
		$(".cursed-discard-resources").show();
	} else {
		$(".cursed-discard-resources").hide();
	}
	redrawHand();

	function redrawHand() {
		$("#num-resources-to-discard").text(formatNumber(numToDiscard - calcNumDiscards()));
		$("#discard-hand-number-brick").text(formatNumber(currHand.brick));
		$("#discard-hand-number-wood").text(formatNumber(currHand.wood));
		$("#discard-hand-number-ore").text(formatNumber(currHand.ore));
		$("#discard-hand-number-wheat").text(formatNumber(currHand.wheat));
		$("#discard-hand-number-sheep").text(formatNumber(currHand.sheep));
		if (currHand.paper !== undefined) {
			$("#discard-hand-number-paper").text(formatNumber(currHand.paper));
			$("#discard-hand-number-cloth").text(formatNumber(currHand.cloth));
			$("#discard-hand-number-coin").text(formatNumber(currHand.coin));
		}
		if (currHand.coal !== undefined) {
			$("#discard-hand-number-coal").text(formatNumber(currHand.coal));
			$("#discard-hand-number-concrete").text(formatNumber(currHand.concrete));
			$("#discard-hand-number-uranium").text(formatNumber(currHand.uranium));
		}
	}

	$(".discard-number").change(function (event) {
		var oldVal = ($(this).data("oldVal") === undefined) ? 0 : $(this).data("oldVal");
		var newVal = parseFloat(formatNumber(parseFloat($(this).val())));
		var res = $(this).attr("res");

		var numDiscards = calcNumDiscards();

		// Handle case where you selected more of a resource than you hold
		if (newVal - oldVal < -currHand[res]) {
			// Handle potential case where more resource than held selected, and too many resources selected
			if (currHand[res] > numToDiscard - numDiscards - newVal) {
				var cappedVal = parseFloat(formatNumber(newVal + numDiscards - numToDiscard));
				$(this).data("oldVal", cappedVal);
				currHand[res] = currHand[res] + (cappedVal - oldVal);
				$(this).val(cappedVal);
			} else {
				var cappedVal = parseFloat(formatNumber(oldVal - currHand[res]));
				$(this).data("oldVal", cappedVal);
				currHand[res] = currHand[res] + (cappedVal - oldVal);
				$(this).val(cappedVal);
			}
			// Handle cases where you select too many resources
		} else if (numDiscards > numToDiscard) {
			var cappedVal = parseFloat(formatNumber(newVal + numDiscards - numToDiscard));
			$(this).data("oldVal", cappedVal);
			currHand[res] = currHand[res] + (cappedVal - oldVal);
			$(this).val(cappedVal);
			// Handle case where number is positive or input is not a number
		} else if (isNaN(newVal) || newVal > 0) {
			$(this).val(oldVal);
			// Regular, non-capped case
		} else {
			$(this).data("oldVal", newVal);
			currHand[res] = currHand[res] + (newVal - oldVal);
			$(this).val(newVal);
		}

		redrawHand();

		if (calcNumDiscards() === numToDiscard) {
			$("#discard-btn").prop("disabled", false);
		} else {
			$("#discard-btn").prop("disabled", true);
		}
	});

	$("#discard-btn").click(function (event) {
		if (calcNumDiscards() === numToDiscard) {
			var toDiscard = {};
			var inputs = $(".discard-number");

			inputs.each(function (indx) {
				var text = $(this).val();
				var num = ((text === "") ? 0 : parseFloat(text));
				var res = $(this).attr("res");
				toDiscard[res] = num < 0 ? -num : num;
			});

			sendDropCardsAction(toDiscard);
			$(".discard-number").off("change");
			$("#discard-btn").off("click");
			$(".discard-number").data("oldVal", 0);
			$("#discard-modal").modal("hide");
		}
	});
}

// When discard modal is hidden, reset number inputs.
$("#discard-modal").on("hide.bs.modal", function () {
	$(".discard-number").val("");
});

//////////////////////////////////////////
// Moving the Robber
//////////////////////////////////////////

// Highlight all tiles on board that robber could be moved to.
function highlightRobbableTiles() {
	for (var i = 0; i < board.tiles.length; i++) {
		if (board.tiles[i].isRobbable()) {
			board.tiles[i].highlight();
		}
	}
	showSpyNetworkOption();
}

// Exit place robber mode, unhighlighting all highlighted tiles.
function exitPlaceRobberMode() {
	for (var i = 0; i < board.tiles.length; i++) {
		if (board.tiles[i].highlighted) {
			board.tiles[i].unHighlight();
		}
	}
	hideSpyNetworkOption();
}

//////////////////////////////////////////
// Play Knight Action
//////////////////////////////////////////

$("#knight-btn").click(sendPlayKnightAction);

//////////////////////////////////////////
// Road Building
//////////////////////////////////////////

var inPlaceRoadMode = false;
var buttonState = {};

/*
 * Disables a button and saves its old state.
 * @param id - the id of the button to disable and save state
 * @param stateMap - the current state of the buttons
 */
function saveAndDisable(id, stateMap) {
	stateMap[id] = $(id).prop("disabled");
	$(id).prop("disabled", true);
}

// When entering place road mode, save state of all build buttons.
function enterPlaceRoadMode() {
	inPlaceRoadMode = true;
	highlightRoads();

	buttonState = {};

	saveAndDisable("#settlement-build-btn", buttonState);
	saveAndDisable("#city-build-btn", buttonState);
	saveAndDisable("#factory-build-btn", buttonState);
	saveAndDisable("#capitol-build-btn", buttonState);
	saveAndDisable("#fortress-build-btn", buttonState);
	saveAndDisable("#testsite-build-btn", buttonState);
	saveAndDisable("#road-build-btn", buttonState);
	saveAndDisable("#buy-dev-card-modal-open", buttonState);

	saveAndDisable("#end-turn-btn", buttonState);
	saveAndDisable("#knight-btn", buttonState);
	saveAndDisable("#year-of-plenty-btn", buttonState);
	saveAndDisable("#monopoly-btn", buttonState);
	saveAndDisable("#road-building-btn", buttonState);
}

/*
 * Restores the state of a button.
 * @param id - the id of the button whose state to restore
 * @param stateMap - the old state of the buttons
 */
function restoreState(id, stateMap) {
	var oldState = stateMap[id];
	$(id).prop("disabled", oldState);
}

// When exiting place road mode, restore state of all build buttons.
function exitPlaceRoadMode() {
	restoreState("#settlement-build-btn", buttonState);
	restoreState("#city-build-btn", buttonState);
	restoreState("#factory-build-btn", buttonState);
	restoreState("#capitol-build-btn", buttonState);
	restoreState("#fortress-build-btn", buttonState);
	restoreState("#testsite-build-btn", buttonState);
	restoreState("#road-build-btn", buttonState);
	restoreState("#buy-dev-card-modal-open", buttonState);

	restoreState("#end-turn-btn", buttonState);
	restoreState("#knight-btn", buttonState);
	restoreState("#year-of-plenty-btn", buttonState);
	restoreState("#monopoly-btn", buttonState);
	restoreState("#road-building-btn", buttonState);

	inPlaceRoadMode = false;

	unHighlightRoads();
}

$("#road-building-btn").click(sendPlayRoadBuildingAction);

//////////////////////////////////////////
// Place settlement (not building one)
//////////////////////////////////////////

var inPlaceSettlementMode = false;

// When place settlement mode is entered, highlight all available intersections.
function enterPlaceSettlementMode() {
	inPlaceSettlementMode = true;
	highlightSettlements();
}

// When place settlement mode is exited, unhighlight all intersections.
function exitPlaceSettlementMode() {
	inPlaceSettlementMode = false;
	unHighlightSettlements();
}

//////////////////////////////////////////
// Take Card Modal
//////////////////////////////////////////

/*
 * Create and enter the take card modal.
 * @param playerIds - the ids of all players who you can take a card from
 */
function enterTakeCardModal(playerIds) {
	var toStealFrom = null;

	$("#take-card-btn").prop("disabled", true);
	$("#take-card-players-list").empty();

	for (var i = 0; i < playerIds.length; i++) {
		var player = playersById[playerIds[i]];
		var color = "rgba(" + player.rgbColor.r + "," + player.rgbColor.g + "," + player.rgbColor.b + ",0.4)";
		$("#take-card-players-list").append("<label class='btn btn-default' style='background-color: " + color + "'>"
			+ "<input type='radio' name='" + player.id + "' autocomplete='off'>" + player.name + "</label>");
	}

	$("#take-card-players-list").find("label").click(function (event) {
		toStealFrom = $(event.target);
		$("#take-card-btn").prop("disabled", false);
	});

	$("#take-card-btn").click(function (event) {
		sendTakeCardAction(parseInt(toStealFrom.find("input").prop("name")));
		$("#take-card-players-list").find("label").off("click");
		$("#take-card-btn").off("click");
		$("#take-card-modal").modal("hide");
	});

	$("#take-card-modal").modal("show");
}

//////////////////////////////////////////
// Trade With Bank
//////////////////////////////////////////

// Bank trade button is initially disabled
$("#bank-trade-btn").prop("disabled", true);

var selectedToGiveElement = null;
var selectedToGiveResource = null;
var selectedToGetElement = null;
var selectedToGetResource = null;

// Handle a to give circle being clicked
$(".to-give-circle-container").click(function (event) {
	var element = $(this);

	// Unhighlight previously selected resource, if one was previously selected
	if (selectedToGiveElement) {
		selectedToGiveElement.removeClass("highlighted-to-give-get-circle");
	}

	// Highlight this resource
	selectedToGiveElement = element;
	selectedToGiveElement.addClass("highlighted-to-give-get-circle");
	var amount = parseFloat($(this).val());

	selectedToGiveResource = selectedToGiveElement.attr("res");
	if (selectedToGiveResource !== null && selectedToGetResource !== null && amount > 0) {
		$("#bank-trade-btn").prop("disabled", false);
		var rate = getExchangeRate(selectedToGiveResource, selectedToGetResource);
		$("#bank-give-amount").text(formatNumber(rate * amount));
	}
});

// Handle a to get circle being clicked
$(".to-get-circle-container").click(function (event) {
	var element = $(this);

	// Unhighlight previously selected resource, if one was previously selected
	if (selectedToGetElement) {
		selectedToGetElement.removeClass("highlighted-to-give-get-circle");
	}

	// Highlight this resource
	selectedToGetElement = element;
	selectedToGetElement.addClass("highlighted-to-give-get-circle");
	var amount = parseFloat($("#bank-trade-amount-input").val());

	selectedToGetResource = selectedToGetElement.attr("res");
	if (selectedToGiveResource !== null && selectedToGetResource !== null && amount > 0) {
		$("#bank-trade-btn").prop("disabled", false);
		var rate = getExchangeRate(selectedToGiveResource, selectedToGetResource);
		$("#bank-give-amount").text(formatNumber(rate * amount));
	}
});

// When the bank trade amount is changed, update the displayed amount to give
$("#bank-trade-amount-input").change(function (event) {
	var amount = parseFloat(formatNumber(parseFloat($("#bank-trade-amount-input").val())));
	$("#bank-trade-amount-input").val(amount);
	if (selectedToGiveResource !== null && selectedToGetResource !== null && amount > 0) {
		var rate = getExchangeRate(selectedToGiveResource, selectedToGetResource);
		$("#bank-give-amount").text(formatNumber(rate * amount));
	}
});

// When the bank trade button is clicked, initiate a trade if all fields have been set
$("#bank-trade-btn").click(function (event) {
	var amount = parseFloat($("#bank-trade-amount-input").val());

	sendTradeWithBankAction(selectedToGiveResource, selectedToGetResource, amount);

	// Reset selected resources
	selectedToGiveElement.removeClass("highlighted-to-give-get-circle");
	selectedToGetElement.removeClass("highlighted-to-give-get-circle");

	selectedToGiveElement = null;
	selectedToGiveResource = null;
	selectedToGetElement = null;
	selectedToGetResource = null;

	$("#bank-trade-btn").prop("disabled", true);
	$("#bank-trade-amount-input").val(1);
	$("#bank-give-amount").text(" ");
});

//////////////////////////////////////////
// Start Game Dialog
//////////////////////////////////////////

/*
 * Creates and displays the game start modal.
 * @param content - the game start data
 */
function showStartGameDialogue(content) {
	var turnOrder = content.data.turnOrder;
	var isFirst = content.data.isFirst;

	if (isFirst) {
		$("#welcome-start-btn").text("Place First Settlements");
		$("#welcome-start-btn").click(startSetupAction);
	} else {
		$("#welcome-start-btn").text("Ready");
	}

	var container = $("#welcome-turn-order-container");
	container.empty();

	if (gameSettings.isDynamic) {
		$("#dynamic-rates-welcome-message").text("You are playing a game with Dynamic Exchange rates. "
			+ "Bank and port rates will change dynamically based on the supply of resources in "
			+ "the game. Acquiring ports still give you the same relative advantage as they do in "
			+ "the classic game of Catan.");
	}

	for (var i = 0; i < turnOrder.length; i++) {
		var player = playersById[turnOrder[i]];
		container.append("<li><span class='welcome-list-item'>"
			+ "<div class='welcome-inline-color' style='background-color: " + player.color + "'></div>"
			+ player.name + "</li>");
	}

	$("#welcome-modal").modal("show");
}

//////////////////////////////////////////
// Roll Dice and Knight or Dice Modal
//////////////////////////////////////////

$("#roll-dice-btn").click(sendRollDiceAction);

// Displays the roll dice modal.
function showRollDiceModal() {
	$("#roll-dice-modal").modal("show");
}

// When the knight option is clicked, send a request to play a knight
$("#knight-dice-play-knight-btn").click(function (event) {
	sendKnightOrDiceAction(true);
});

// When the roll dice button is clicked, send a request to roll the dice
$("#knight-dice-roll-dice-btn").click(function (event) {
	sendKnightOrDiceAction(false);
});

// Display the knight or dice modal.
function showKnightOrDiceModal() {
	$("#knight-or-dice-modal").modal("show");
}

//////////////////////////////////////////
// Disconnected Users
//////////////////////////////////////////

var timeoutInterval;

/*
 * Create and display the disconnected users modal.
 * @param disconnectData - data about the users that have disconnected
 */
function showDisconnectedUsersModal(disconnectData) {
	clearInterval(timeoutInterval);
	timeoutInterval = setInterval(function () {
		var millisLeft = disconnectData.expiresAt - Date.now();
		var secondsLeft = Math.round(millisLeft / 1000);

		$("#disconnected-user-name").text(disconnectData.users[0].userName);
		$("#disconnected-user-time").text(secondsLeft);
	}, 1000);

	$("#disconnected-user-modal").modal("show");
}

// Hide the disconnected users modal
function hideDisconnectedUsersModal() {
	clearInterval(timeoutInterval);
	$("#disconnected-user-modal").modal("hide");
}

//////////////////////////////////////////
// Interplayer Trade Panel
//////////////////////////////////////////

var currentTrade = { brick: 0, wood: 0, ore: 0, wheat: 0, sheep: 0, coal: 0, concrete: 0, uranium: 0 };

// Clear the current interplayer trade
function clearInterplayerTrades() {
	// Clear currently displayed trade
	$(".interplayer-trade-input").val("");
	$(".to-give-list-item").addClass("hidden");
	$(".to-get-list-item").addClass("hidden");
	$(".trade-number").text("");

	currentTrade = { brick: 0, wood: 0, ore: 0, wheat: 0, sheep: 0, coal: 0, concrete: 0, uranium: 0 };

	// Disabled trade button 
	$("#propose-interplayer-trade-btn").prop("disabled", true);
}

/*
 * Determine whether an interplayer trade can be proposed.
 * @return whether an interplayer trade can be proposed
 */
function canTrade() {
	var toGive = false;
	var toGet = false;

	for (var resource in currentTrade) {
		if (currentTrade[resource] < 0) {
			toGive = true;
		} else if (currentTrade[resource] > 0) {
			toGet = true;
		}
	}

	return (toGive && toGet);
}

/*
 * Updates the to give and to get panels for a certain resource.
 * @param resource - the resource to update
 * @param oldVal - the old value of this resource
 * @param newVal - the new value of this resourcce
 */
function updateToGiveGetPanels(resource, newVal, oldVal) {
	if (oldVal !== undefined && oldVal !== 0) {
		// Find old value container
		var container = $(oldVal > 0 ? "#to-get-container" : "#to-give-container");
		var element = container.children("[res=" + resource + "]");

		// Empty and hide old container
		element.addClass("hidden");
	}

	if (newVal !== undefined && newVal !== 0) {
		// Find old value container
		var container = $(newVal > 0 ? "#to-get-container" : "#to-give-container");
		var element = container.children("[res=" + resource + "]");

		// Show container and set correct text
		element.removeClass("hidden");
		element.children(".trade-number").text(Math.abs(newVal));
	}
}

// Handle updates to the amount of a resource to trade.
$(".interplayer-trade-input").change(function (event) {
	var resource = $(this).attr("res");
	var playerHand = playersById[playerId].hand;
	var maxToGive = playerHand[resource];

	var newVal = parseFloat(formatNumber(parseFloat($(this).val())));
	var oldVal = $(this).data("oldVal");

	if (newVal < -maxToGive) {
		if (oldVal === undefined) {
			$(this).val(0);
		} else {
			$(this).val(oldVal);
		}
	} else if (isNaN(newVal)) {
		$(this).data("oldVal", 0);
		$(this).val(0);
		currentTrade[resource] = 0;
		updateToGiveGetPanels(resource, 0, parseFloat(oldVal));
	} else {
		$(this).data("oldVal", newVal);
		$(this).val(newVal);
		currentTrade[resource] = newVal;
		updateToGiveGetPanels(resource, newVal, parseFloat(oldVal));
	}

	if (canTrade()) {
		$("#propose-interplayer-trade-btn").prop("disabled", false);
	} else {
		$("#propose-interplayer-trade-btn").prop("disabled", true);
	}
});

// When the propose trade button is clicked send a propose trade action.
$("#propose-interplayer-trade-btn").click(function (event) {
	sendProposeTradeAction(currentTrade);
	clearInterplayerTrades();
});

/*
 * Handle a review trade action response.
 * @param closeModal - whether to close the trade responses modal or not
 */
function handleReviewTradeAction(closeModal) {
	if (closeModal) {
		$("#trade-responses-modal").modal("hide");
	}
}

//////////////////////////////////////////
// Review Trade Modal
//////////////////////////////////////////

/*
 * Open the review trade modal.
 * @param tradeData - data about the current trade
 */
function showReviewTradeModal(tradeData) {
	var resources = tradeData._resources;

	// Clear previously shown resources
	$("#review-to-give-container [res]").addClass("hidden");
	$("#review-to-get-container [res]").addClass("hidden");

	// Add resources in trade to review modal
	for (var res in resources) {
		var number = resources[res];

		if (number !== 0) {
			var container = $(number > 0 ? "#review-to-give-container" : "#review-to-get-container");
			var element = container.children("[res=" + res + "]");

			element.removeClass("hidden");
			element.children(".review-trade-number").text(Math.abs(number));
		}
	}

	$("#review-trade-modal").modal("show");
}

// Exit the review trade modal
function exitReviewTradeModal() {
	$("#review-trade-modal").modal("hide");
}

$("#review-trade-accept-btn").click(function (event) {
	sendReviewTradeAction(true);
});

$("#review-trade-reject-btn").click(function (event) {
	sendReviewTradeAction(false);
});

//////////////////////////////////////////
// Trade Response Modal
//////////////////////////////////////////

/*
 * Open the trade responses modal.
 * @param tradeData - data about the current trade and who has accepted or declined
 */
function showTradeResponseModal(tradeData) {
	var resources = tradeData._resources;
	var accepted = tradeData._acceptedTrade;
	var declined = tradeData._declinedTrade;

	// Clear previously shown resources
	$("#trade-responses-to-give-container [res]").addClass("hidden");
	$("#trade-responses-to-get-container [res]").addClass("hidden");

	// Add resources in trade to trade responses modal
	for (var res in resources) {
		var number = resources[res];

		if (number !== 0) {
			var container = $(number > 0 ? "#trade-responses-to-get-container" : "#trade-responses-to-give-container");
			var element = container.children("[res=" + res + "]");

			element.removeClass("hidden");
			element.children(".trade-responses-trade-number").text(Math.abs(number));
		}
	}

	// Add player responses
	var playerContainer = $("#trade-responses-players-container");
	playerContainer.empty();

	for (var i = 0; i < players.length; i++) {
		var player = playersById[players[i].id];
		if (player.id !== tradeData._trader) {
			// Add finalize button if player was accepted
			if (accepted.indexOf(player.id) !== -1) {
				playerContainer.append("<p><span class='welcome-list-item'>"
					+ "<div class='welcome-inline-color' style='background-color: " + player.color + "'></div>"
					+ player.name + " accepted the trade <button class='btn btn-success finalize-trade-btn' tradee='" + player.id + "'>Finalize Trade</button></p>");
				// Add message if player declined trade
			} else if (declined.indexOf(player.id) !== -1) {
				playerContainer.append("<p><span class='welcome-list-item'>"
					+ "<div class='welcome-inline-color' style='background-color: " + player.color + "'></div>"
					+ player.name + " declined the trade</p>");
				// Add message if player has not yet responded to trade
			} else {
				playerContainer.append("<p><span class='welcome-list-item'>"
					+ "<div class='welcome-inline-color' style='background-color: " + player.color + "'></div>"
					+ player.name + " has not responded</p>");
			}
		}
	}

	$(".finalize-trade-btn").off("click");
	$(".finalize-trade-btn").click(function (event) {
		var tradee = $(this).attr("tradee");
		sendTradeResponseAction(true, playerId, tradee);
		$("#trade-responses-modal").modal("hide");
	});

	$("#trade-responses-modal").modal("show");
}

// When the trade response cancel button is clicked, send trade response action to notify other players
$("#trade-responses-cancel-trade-btn").click(function (event) {
	sendTradeResponseAction(false, playerId, 0);
	$("#trade-responses-modal").modal("hide");
});

//////////////////////////////////////////
// Winner Modal
//////////////////////////////////////////

/*
 * Show the game won modal.
 * @param winnerId - the id of the winning player
 * @param winReason - optional: "exodia" when a Cursed Catan player won by holding all of Exodia
 */
function showWinnerModal(winnerId, winReason, drawReason) {
	var winner = playersById[winnerId];

	var byExodia = (winReason === "exodia");
	var byDraw = (winReason === "draw");
	var bySurvival = (winReason === "survivor");

	if (playerId === winnerId) {
		$("#winnerLabel").text(byExodia ? "You won with Exodia!" : (byDraw ? "You won the draw!"
			: (bySurvival ? "You are the last one standing!" : "You Won the Game!")));
	} else {
		$("#winnerLabel").text(byExodia ? winner.name + " won with Exodia!"
			: (byDraw ? winner.name + " won the draw" : (bySurvival ? winner.name + " is the last one standing"
				: winner.name + " Won the Game")));
	}

	if (byDraw) {
		$("#winner-modal .modal-body").append($("<p></p>").text((drawReason || "The game ended in a draw") + "."));
		$("#winner-modal .modal-body").append("<p>In a draw, the most victory points wins, then the highest social credit.</p>");
	}

	$("#winner-modal .modal-body").append("<p>The game is over. You can start a new game of Catan from the home screen.</p>");
	$("#winner-modal").modal("show");
}

/*
 * Show the modal for a drawn game that nobody won (still tied on victory
 * points and social credit).
 * @param drawReason - why the game was drawn
 */
function showDrawModal(drawReason) {
	$("#winnerLabel").text("The game ended in a draw");
	$("#winner-modal .modal-body").append($("<p></p>").text((drawReason || "The game ended in a draw") + "."));
	$("#winner-modal .modal-body").append("<p>Victory points and social credit are tied, so nobody wins. "
		+ "You can start a new game of Catan from the home screen.</p>");
	$("#winner-modal").modal("show");
}

$("#return-home-btn").click(deleteAllCookiesAndGoHome);

//////////////////////////////////////////
// Update Resource
//////////////////////////////////////////

var currSeqPlace = 0;
var updateResourceSeq = [38, 38, 40, 40, 37, 39, 37, 39, 66, 65, 13];

// When a key is pressed, progress through update resources sequence
$(document).keydown(function (event) {
	var key = (event.keyCode ? event.keyCode : event.which);
	if (key === updateResourceSeq[currSeqPlace]) {
		currSeqPlace = currSeqPlace + 1;
	} else {
		currSeqPlace = 0;
	}

	if (currSeqPlace === updateResourceSeq.length) {
		sendUpdateResourceAction();
	}
});

//////////////////////////////////////////
// Decimal Trade Rates
//////////////////////////////////////////

/*
 * Set input buttons to only allow decimals based on the isDecimal option.
 * @param isDecimal - whether the isDecimal option is set
 */
function setDecimalTradeRates(isDecimal) {
	if (isDecimal) {
		$("input[type=number]").attr("step", 0.01);
	} else {
		$("input[type=number]").attr("step", 1);
	}
}

//////////////////////////////////////////
// Game Stats Page
//////////////////////////////////////////

// Create and show the roll distribution modal.
$("#show-stats-btn").click(function (event) {
	var rolls = gameStats.rolls;
	var data = {
		labels: ['2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12'],
		series: [rolls]
	};

	var options = {
		width: 400,
		height: 400
	};

	new Chartist.Bar('.ct-chart', data, options);
});

//////////////////////////////////////////
// Options Tab
//////////////////////////////////////////

var muted = false;

// Create and fill the extras tab
function buildExtrasTab() {
	$("#game-settings-container").empty();
	$("#game-settings-container").append("<p><strong>Victory Points: </strong>" + gameSettings.winningPointCount + "</p>"
		+ "<p><strong>Number of Players: </strong>" + gameSettings.numPlayers + "</p>"
		+ "<p><strong>Decimal Values: </strong>" + (gameSettings.isDecimal ? "ON" : "OFF") + "</p>"
		+ "<p><strong>Dynamic Rates: </strong>" + (gameSettings.isDynamic ? "ON" : "OFF") + "</p>"
		+ (gameSettings.isCitiesAndKnights ? "<p><strong>Expansion: </strong>Cities &amp; Knights</p>" : "")
		+ (gameSettings.isCursedCatan ? "<p><strong>Expansion: </strong>Cursed Catan</p>" : ""));

	$("#game-stats-container").empty();
	$("#game-stats-container").append("<p><strong>Turn: </strong>" + gameStats.turn + "</p>");

	// C&K: Show barbarian track in extras if available
	console.log("=== buildExtrasTab C&K check ===", gameSettings, gameSettings ? gameSettings.isCitiesAndKnights : "no settings");
	if (gameSettings.isCitiesAndKnights) {
		console.log("=== CALLING revealCKUI ===");
		revealCKUI();
	}
	if (gameSettings.isCursedCatan) {
		revealCursedUI();
	}
}

/*
 * Cursed Catan: uranium cannot be bought (from the bank or from players) until
 * the Great War has started, so its "receive" and player-trade controls only
 * appear then. Giving uranium to the bank (2:1) is always possible.
 */
function updateUraniumTradeVisibility() {
	var available = !!(gameSettings && gameSettings.isCursedCatan && greatWarTriggered);
	$(".uranium-trade-option").toggleClass("hidden", !available);
}

/*
 * Reveals Cursed Catan UI elements that are hidden by default.
 */
function revealCursedUI() {
	$("#cursed-resources-container").removeClass("hidden");
	$(".cursed-build-option").removeClass("hidden");
	$(".cursed-trade-option").removeClass("hidden");
	$(".cursed-card-option").removeClass("hidden");
	$("body").addClass("cursed-game");
	drawIndustryTrack();
}

// Cursed Catan: where the March of Industry stands (set from the game state)
var industryTrack = 0;
var greatWarTriggered = false;
// Cursed Catan: who has taken the longest turn so far (-1 if nobody yet)
var longestTurnPlayerId = -1;
var longestTurnSeconds = 0;

/*
 * Shows the 12-space March of Industry in the game stats panel. It advances
 * by one at the end of each turn in which coal was spent; the Great War
 * begins at 12.
 */
function drawIndustryTrack() {
	$("#industry-track").remove();
	if (warData) {
		// There is no Industry track in the war
		drawWarPanel();
		return;
	}
	if (warOutcome) {
		// The war is over; the Industry track is no more
		drawWarOutcome();
		return;
	}
	if (!industryTrack) {
		return;
	}
	var html = "<div id='industry-track' style='margin-top:8px;'>"
		+ "<p><strong>March of Industry:</strong> " + industryTrack + " / 12"
		+ (greatWarTriggered ? " &mdash; <strong>Great War!</strong>" : "") + "</p><div>";
	for (var i = 1; i <= 12; i++) {
		var state = i === industryTrack ? "current" : (i < industryTrack ? "past" : "future");
		var bg = state === "current" ? "#333" : (state === "past" ? "#c9b98a" : "#f3ecd9");
		var fg = state === "current" ? "#fff" : "#444";
		html += "<span class='industry-space industry-" + state + "' style='display:inline-block; width:22px; "
			+ "height:22px; line-height:22px; margin:1px; text-align:center; font-size:11px; "
			+ "border:1px solid #444; background:" + bg + "; color:" + fg + ";'>" + i + "</span>";
	}
	html += "</div><p class='text-muted' style='font-size:11px; margin-top:4px;'>Advances at the end of each turn "
		+ "in which coal was spent.</p>";
	if (longestTurnPlayerId >= 0 && playersById[longestTurnPlayerId]) {
		html += "<p id='longest-turn-info'><strong>Longest Turn:</strong> <span class='longest-turn-name'></span> ("
			+ longestTurnSeconds + "s, &minus;2 VP)</p>";
	}
	html += "</div>";
	$("#game-stats-container").append(html);
	if (longestTurnPlayerId >= 0 && playersById[longestTurnPlayerId]) {
		$("#industry-track .longest-turn-name").text(playersById[longestTurnPlayerId].name);
	}
}

/*
 * Cursed Catan factories: each factory produced a resource. For each one the
 * player either keeps it (free) or spends 1 coal to take any resource instead.
 * @param units - the resource each factory produced
 * @param maxCoal - how much coal may be spent (coal from this roll cannot be)
 */
function enterFactoryModal(units, maxCoal) {
	// A state update arrives while the dialog is open; keep the player's picks.
	if ($("#factory-modal").length > 0 && $("#factory-modal").hasClass("in")) {
		return;
	}
	var swaps = ["wood", "brick", "sheep", "wheat", "ore", "concrete"];
	var body = "<p>Your factories produced! For each one, take the resource, or spend 1 coal to take any "
		+ "resource instead. (You can spend up to <strong>" + maxCoal + "</strong> coal; coal from this roll "
		+ "cannot be spent.)</p><div id='factory-picker'>";
	for (var i = 0; i < units.length; i++) {
		body += "<div class='factory-row' style='margin:6px 0;'><strong>Factory " + (i + 1) + ":</strong> "
			+ "<select class='form-control input-sm factory-choice' style='display:inline-block; width:auto;'>"
			+ "<option value='keep'>Take " + units[i] + " (free)</option>";
		for (var s = 0; s < swaps.length; s++) {
			body += "<option value='" + swaps[s] + "'>Spend 1 coal: take " + swaps[s] + "</option>";
		}
		body += "</select></div>";
	}
	body += "</div><p class='text-muted'>Coal to spend: <span id='factory-coal-used'>0</span> / " + maxCoal + "</p>";

	var $modal = createDynamicModal("factory-modal", "Factory", body, "Confirm");
	$modal.attr("data-backdrop", "static").attr("data-keyboard", "false");
	$modal.find("[data-dismiss='modal']").hide();

	function selections() {
		var picks = [];
		$modal.find(".factory-choice").each(function () {
			picks.push($(this).val());
		});
		return picks;
	}
	function refresh() {
		var used = 0;
		selections().forEach(function (p) {
			if (p !== "keep") {
				used++;
			}
		});
		$("#factory-coal-used").text(used);
		$("#factory-modal-confirm").prop("disabled", used > maxCoal);
	}
	$modal.find(".factory-choice").change(refresh);
	$("#factory-modal-confirm").click(function () {
		sendFactoryProductionAction(selections());
		$modal.modal("hide");
	});
	$modal.on("hidden.bs.modal", function () {
		$modal.remove();
	});
	refresh();
	$modal.modal("show");
}

/*
 * Reveals Cities & Knights UI elements that are hidden by default.
 */
function revealCKUI() {
	console.log("=== revealCKUI called ===");
	console.log("ck-build-option count:", $(".ck-build-option").length);
	console.log("ck-commodities-container count:", $("#ck-commodities-container").length);
	console.log("ck-progress-cards-panel count:", $("#ck-progress-cards-panel").length);
	console.log("barbarian-track-container count:", $("#barbarian-track-container").length);
	$(".ck-build-option").removeClass("hidden");
	$("#ck-commodities-container").removeClass("hidden");
	$("#ck-progress-cards-panel").removeClass("hidden");
	// Hide base game Largest Army references since C&K replaces them
}

/*
 * Adds a message to message history.
 * @param message - the message to add to message history
 */
function addToMessageHistory(message) {
	$("#message-history-list").prepend("<li class='list-group-item'>" + message + "</li>");
}

// Handle the mute button being clicked.
$("#mute-btn").click(function () {
	muted = !($(this).hasClass("active"));
});


//////////////////////////////////////////
// Dice Display
//////////////////////////////////////////

function updateDiceDisplay(red, white, event) {
	var $display = $("#dice-display");
	$display.removeClass("hidden");

	$(".die").removeClass("hidden"); // Ensure dice are visible

	$("#red-die-val").text(red);
	$("#white-die-val").text(white);

	var $eventDie = $("#event-die-val");
	$eventDie.removeClass("ship green blue yellow");

	if (event) {
		$eventDie.show();
		// event values: "ship", "green", "blue", "yellow"
		$eventDie.addClass(event);

		switch (event) {
			case "ship":
				$eventDie.text("Ship"); // use short text for now
				break;
			case "green":
				$eventDie.text("Trade");
				break;
			case "blue":
				$eventDie.text("Politic");
				break;
			case "yellow":
				$eventDie.text("Sci");
				break;
			default:
				$eventDie.text("?");
		}
	} else {
		$eventDie.hide();
	}
}

//////////////////////////////////////////
// Progress Card Follow-Up UI Helpers
//////////////////////////////////////////

/**
 * Creates a dynamic Bootstrap modal with the given content.
 * Returns the jQuery element so callers can add event handlers and show it.
 */
function createDynamicModal(modalId, title, bodyHtml, confirmBtnText) {
	// Remove any existing modal with this id
	$("#" + modalId).remove();

	var html = '<div class="modal fade" id="' + modalId + '" tabindex="-1" role="dialog">'
		+ '<div class="modal-dialog" role="document"><div class="modal-content">'
		+ '<div class="modal-header"><h4 class="modal-title">' + title + '</h4></div>'
		+ '<div class="modal-body">' + bodyHtml + '</div>'
		+ '<div class="modal-footer">'
		+ '<button type="button" class="btn btn-default" data-dismiss="modal">Cancel</button>'
		+ '<button type="button" class="btn btn-primary" id="' + modalId + '-confirm" disabled>' + confirmBtnText + '</button>'
		+ '</div></div></div></div>';
	$("body").append(html);
	return $("#" + modalId);
}

/**
 * Diplomat: enter a mode where the player clicks a road to remove.
 * Highlights all roads and waits for a click.
 */
var inRemoveRoadMode = false;

function enterRemoveRoadMode() {
	inRemoveRoadMode = true;
	addMessage("Click on a road to remove it (Diplomat).");

	for (var i = 0; i < board.paths.length; i++) {
		var path = board.paths[i];
		if (path.containsRoad) {
			path.highlight();
		}
	}
}

function exitRemoveRoadMode() {
	inRemoveRoadMode = false;
	for (var i = 0; i < board.paths.length; i++) {
		if (board.paths[i].highlighted) {
			board.paths[i].unHighlight();
		}
	}
}

/**
 * Place Knight: enter a mode where the player clicks an intersection to place a knight.
 */
var inPlaceKnightMode = false;
function enterPlaceKnightMode() {
	inPlaceKnightMode = true;
	addMessage("Click on an intersection adjacent to one of your roads to place a knight.");
	$("#place-knight-btn").removeClass("btn-default").addClass("btn-danger").val("Cancel Build");
	
	for (var i = 0; i < board.intersections.length; i++) {
		var inter = board.intersections[i];
		//if (!(inter.building === BUILDNG.SETTLEMENT || inter.building === BUIDLING.CITY || inter.building === BUILDING.KNIGHT)) {
			inter.highlight();
		//}
	}
}

function exitPlaceKnightMode() {
	inPlaceKnightMode = false;
	$("#place-knight-btn").removeClass("btn-danger").addClass("btn-default").val("Place Knight");
	for (var i = 0; i < board.intersections.length; i++) {
		if (board.intersections[i].highlighted) {
			board.intersections[i].unHighlight();
		}
	}
}
/**
 * City Wall: enter a mode where the player clicks one of their own cities.
 * (The server validates cost, ownership and the 3-wall maximum.)
 */
var inCityWallMode = false;
 
function enterCityWallMode() {
	exitBuildMode();
	inCityWallMode = true;
	$("#city-wall-build-btn").removeClass("btn-default").addClass("btn-danger").val("Cancel Build");
	addMessage("Click on one of your cities to build a city wall.");
	for (var i = 0; i < board.intersections.length; i++) {
		var inter = board.intersections[i];
		if (inter.building === BUILDING.CITY && inter.player.id === playerId) {
			inter.highlight();
		}
	}
}
 
function exitCityWallMode() {
	inCityWallMode = false;
	$("#city-wall-build-btn").removeClass("btn-danger").addClass("btn-default").val("Build City Wall");
	for (var i = 0; i < board.intersections.length; i++) {
		if (board.intersections[i].highlighted) {
			board.intersections[i].unHighlight();
		}
	}
}
 
// Cancel any C&K placement mode (knight / city wall) that is active.
function exitCKBuildModes() {
	if (inPlaceKnightMode) exitPlaceKnightMode();
	if (inCityWallMode) exitCityWallMode();
	if (inActivateKnightMode) exitActivateKnightMode();
	if (inPromoteKnightMode) exitPromoteKnightMode();
	if (inMoveKnightMode) exitMoveKnightMode();
	if (inBuildFactoryMode) exitBuildFactoryMode();
	if (inBuildCapitolMode) exitBuildCapitolMode();
	if (inBuildFortressMode) exitBuildFortressMode();
	if (inBuildTestSiteMode) exitBuildTestSiteMode();
	if (inRebuildMode) exitRebuildMode();
}

/*
 * Cursed Catan: fortresses and test sites are built on a tile next to one of
 * your buildings. Click the build button, then a highlighted tile.
 */
var inBuildFortressMode = false;
var inBuildTestSiteMode = false;
var structureModeTiles = [];

// True if one of my buildings stands on a corner of the tile.
function tileTouchedByMe(tile) {
	for (var i = 0; i < board.intersections.length; i++) {
		var inter = board.intersections[i];
		if (inter.building === BUILDING.NONE || !inter.player || inter.player.id !== playerId) {
			continue;
		}
		var corners = [inter.intersectCoordinates.coord1, inter.intersectCoordinates.coord2,
			inter.intersectCoordinates.coord3];
		for (var c = 0; c < corners.length; c++) {
			if (corners[c].x === tile.coordinates.x && corners[c].y === tile.coordinates.y
				&& corners[c].z === tile.coordinates.z) {
				return true;
			}
		}
	}
	return false;
}

// True if I already have a structure of this type ("fortress" or "test_site") on the tile.
function iHaveStructureOn(tile, type) {
	for (var i = 0; i < (tile.structures || []).length; i++) {
		if (tile.structures[i].type === type && tile.structures[i].player === playerId) {
			return true;
		}
	}
	return false;
}

// Highlights the tiles that pass the test; clicking one calls onChoose(tile).
function highlightStructureTiles(isEligible, onChoose) {
	structureModeTiles = [];
	for (var i = 0; i < board.tiles.length; i++) {
		var tile = board.tiles[i];
		if (tile.tileType === TILE_TYPE.SEA || !isEligible(tile)) {
			continue;
		}
		var circle = $("#" + tile.id + "-wrapper .number-circle");
		circle.addClass("number-circle-highlighted");
		tile.highlighted = true;
		structureModeTiles.push(tile);
		(function (t, c) {
			c.off("click");
			c.click(function () {
				onChoose(t);
			});
		})(tile, circle);
	}
	return structureModeTiles.length;
}

function clearStructureTileHighlights() {
	for (var i = 0; i < structureModeTiles.length; i++) {
		var t = structureModeTiles[i];
		$("#" + t.id + "-wrapper .number-circle").off("click").removeClass("number-circle-highlighted");
		if (t.highlighted) {
			t.unHighlight();
		}
	}
	structureModeTiles = [];
}

function enterBuildFortressMode() {
	exitBuildMode();
	var count = highlightStructureTiles(function (tile) {
		return tileTouchedByMe(tile) && !iHaveStructureOn(tile, "fortress");
	}, function (tile) {
		sendBuildFortressAction(tile.coordinates);
		exitBuildFortressMode();
	});
	if (count === 0) {
		addMessage("You have no tile next to your buildings that can hold a fortress.");
		return;
	}
	inBuildFortressMode = true;
	$("#fortress-build-btn").removeClass("btn-default").addClass("btn-danger").val("Cancel Build");
	addMessage("Click a tile next to one of your buildings to build a fortress.");
}

function exitBuildFortressMode() {
	inBuildFortressMode = false;
	$("#fortress-build-btn").removeClass("btn-danger").addClass("btn-default").val("Build Fortress");
	clearStructureTileHighlights();
}

function enterBuildTestSiteMode() {
	exitBuildMode();
	var count = highlightStructureTiles(function (tile) {
		var rightTile = tile.tileType === TILE_TYPE.DESERT || tile.number === 2 || tile.number === 12;
		return rightTile && tileTouchedByMe(tile) && !iHaveStructureOn(tile, "test_site");
	}, function (tile) {
		sendBuildTestSiteAction(tile.coordinates);
		exitBuildTestSiteMode();
	});
	if (count === 0) {
		addMessage("You have no 2, 12 or desert next to your buildings for a test site.");
		return;
	}
	inBuildTestSiteMode = true;
	$("#testsite-build-btn").removeClass("btn-default").addClass("btn-danger").val("Cancel Build");
	addMessage("Click a 2, a 12 or a desert next to one of your buildings to build a test site.");
}

function exitBuildTestSiteMode() {
	inBuildTestSiteMode = false;
	$("#testsite-build-btn").removeClass("btn-danger").addClass("btn-default").val("Build Test Site");
	clearStructureTileHighlights();
}

$("#fortress-build-btn").click(function () {
	if (inBuildFortressMode) {
		exitBuildFortressMode();
	} else {
		enterBuildFortressMode();
	}
});

$("#testsite-build-btn").click(function () {
	if (inBuildTestSiteMode) {
		exitBuildTestSiteMode();
	} else {
		enterBuildTestSiteMode();
	}
});

/*
 * Cursed Catan: upgrade one of your settlements to a factory, or one of your
 * cities to a capitol. Click the build button, then the building.
 */
var inBuildFactoryMode = false;
var inBuildCapitolMode = false;

function highlightOwnBuildings(buildingType) {
	var count = 0;
	for (var i = 0; i < board.intersections.length; i++) {
		var inter = board.intersections[i];
		if (inter.building === buildingType && inter.player.id === playerId) {
			inter.highlight();
			count++;
		}
	}
	return count;
}

function enterBuildFactoryMode() {
	exitBuildMode();
	if (highlightOwnBuildings(BUILDING.SETTLEMENT) === 0) {
		addMessage("You have no settlements to upgrade to a factory.");
		return;
	}
	inBuildFactoryMode = true;
	$("#factory-build-btn").removeClass("btn-default").addClass("btn-danger").val("Cancel Build");
	addMessage("Click one of your settlements to build a factory.");
}

function exitBuildFactoryMode() {
	inBuildFactoryMode = false;
	$("#factory-build-btn").removeClass("btn-danger").addClass("btn-default").val("Build Factory");
	unHighlightAllIntersections();
}

function enterBuildCapitolMode() {
	exitBuildMode();
	if (highlightOwnBuildings(BUILDING.CITY) === 0) {
		addMessage("You have no cities to upgrade to a capitol.");
		return;
	}
	inBuildCapitolMode = true;
	$("#capitol-build-btn").removeClass("btn-default").addClass("btn-danger").val("Cancel Build");
	addMessage("Click one of your cities to build a capitol.");
}

function exitBuildCapitolMode() {
	inBuildCapitolMode = false;
	$("#capitol-build-btn").removeClass("btn-danger").addClass("btn-default").val("Build Capitol");
	unHighlightAllIntersections();
}

$("#factory-build-btn").click(function () {
	if (inBuildFactoryMode) {
		exitBuildFactoryMode();
	} else {
		enterBuildFactoryMode();
	}
});

$("#capitol-build-btn").click(function () {
	if (inBuildCapitolMode) {
		exitBuildCapitolMode();
	} else {
		enterBuildCapitolMode();
	}
});

/*
 * Cursed Catan gold: choose which resources to take. Each resource has a - and
 * a + button; Confirm unlocks when exactly "count" have been chosen.
 * @param count - how many resources the player takes
 */
function enterGoldModal(count) {
	// A state update arrives while the dialog is open; keep the player's picks.
	if ($("#gold-modal").length > 0 && $("#gold-modal").hasClass("in")) {
		return;
	}
	var resources = ["wood", "brick", "sheep", "wheat", "ore", "coal", "concrete"];
	var picked = {};
	var body = "<p>A gold tile paid out! Choose <strong>" + count + "</strong> resource"
		+ (count === 1 ? "" : "s") + ".</p><div id='gold-picker'>";
	for (var i = 0; i < resources.length; i++) {
		picked[resources[i]] = 0;
		body += "<div class='gold-row' res='" + resources[i] + "' style='margin:4px 0;'>"
			+ "<button type='button' class='btn btn-default btn-xs gold-minus'>&minus;</button> "
			+ "<span class='gold-amount' style='display:inline-block;width:2em;text-align:center;'>0</span> "
			+ "<button type='button' class='btn btn-default btn-xs gold-plus'>+</button> "
			+ "<span class='circle build-circle " + resources[i] + "-color' style='display:inline-block;vertical-align:middle;'></span> "
			+ resources[i].charAt(0).toUpperCase() + resources[i].slice(1) + "</div>";
	}
	body += "</div><p class='text-muted'>Chosen: <span id='gold-chosen'>0</span> / " + count + "</p>";

	var $modal = createDynamicModal("gold-modal", "Gold", body, "Take resources");
	$modal.attr("data-backdrop", "static").attr("data-keyboard", "false");
	$modal.find("[data-dismiss='modal']").hide();

	function chosenTotal() {
		var total = 0;
		for (var r in picked) {
			total += picked[r];
		}
		return total;
	}
	function refresh() {
		for (var r in picked) {
			$modal.find(".gold-row[res='" + r + "'] .gold-amount").text(picked[r]);
		}
		var total = chosenTotal();
		$("#gold-chosen").text(total);
		$("#gold-modal-confirm").prop("disabled", total !== count);
	}
	$modal.find(".gold-plus").click(function () {
		var r = $(this).closest(".gold-row").attr("res");
		if (chosenTotal() < count) {
			picked[r]++;
			refresh();
		}
	});
	$modal.find(".gold-minus").click(function () {
		var r = $(this).closest(".gold-row").attr("res");
		if (picked[r] > 0) {
			picked[r]--;
			refresh();
		}
	});
	$("#gold-modal-confirm").click(function () {
		var chosen = {};
		for (var r in picked) {
			if (picked[r] > 0) {
				chosen[r] = picked[r];
			}
		}
		sendGoldResourceAction(chosen);
		$modal.modal("hide");
	});
	$modal.on("hidden.bs.modal", function () {
		$modal.remove();
	});
	$modal.modal("show");
}
// Build-menu buttons: click once to start, click again to cancel.
$("#place-knight-btn").click(function () {
	if (inPlaceKnightMode) {
		exitPlaceKnightMode();
	} else {
		enterPlaceKnightMode();
	}
});
 
$("#city-wall-build-btn").click(function () {
	if (inCityWallMode) {
		exitCityWallMode();
	} else {
		enterCityWallMode();
	}
});
$("#activate-knight-btn").click(function () {
	if (inActivateKnightMode) {
		exitActivateKnightMode();
	} else {
		enterActivateKnightMode();
	}
});
 
$("#promote-knight-btn").click(function () {
	if (inPromoteKnightMode) {
		exitPromoteKnightMode();
	} else {
		enterPromoteKnightMode();
	}
});
$("#move-knight-btn").click(function () {
	if (inMoveKnightMode) {
		exitMoveKnightMode();
	} else {
		enterMoveKnightMode();
	}
});
/**
 * Move / Displace Knight, in two clicks:
 *   1. click one of your active knights that can act this turn
 *   2. click where it should go: an empty intersection, or an opponent's
 *      weaker knight to displace it.
 * The server checks road connectivity and everything else.
 */
var inMoveKnightMode = false;
var moveKnightStage = 0;
var moveKnightFrom = null;
var moveKnightLevel = 0;
 
function unHighlightAllIntersections() {
	for (var i = 0; i < board.intersections.length; i++) {
		if (board.intersections[i].highlighted) {
			board.intersections[i].unHighlight();
		}
	}
}
 
function enterMoveKnightMode() {
	exitBuildMode();
	inMoveKnightMode = true;
	moveKnightStage = 1;
	moveKnightFrom = null;
	var count = 0;
	for (var i = 0; i < board.intersections.length; i++) {
		var inter = board.intersections[i];
		if (inter.building === BUILDING.KNIGHT && inter.player.id === playerId
			&& inter.knightActive && inter.knightCanAct) {
			inter.highlight();
			count++;
		}
	}
	if (count === 0) {
		inMoveKnightMode = false;
		moveKnightStage = 0;
		addMessage("You have no active knights that can act this turn.");
		return;
	}
	$("#move-knight-btn").removeClass("btn-default").addClass("btn-danger").val("Cancel");
	addMessage("Click one of your active knights to move it.");
}
 
function exitMoveKnightMode() {
	inMoveKnightMode = false;
	moveKnightStage = 0;
	moveKnightFrom = null;
	$("#move-knight-btn").removeClass("btn-danger").addClass("btn-default").val("Move / Displace Knight");
	unHighlightAllIntersections();
}
 
function handleMoveKnightClick(inter) {
	if (moveKnightStage === 1) {
		moveKnightFrom = inter.intersectCoordinates;
		moveKnightLevel = inter.knightLevel;
		moveKnightStage = 2;
		unHighlightAllIntersections();
		for (var i = 0; i < board.intersections.length; i++) {
			var other = board.intersections[i];
			if (other === inter) {
				continue;
			}
			if (other.building === BUILDING.NONE) {
				other.highlight();
			} else if (other.building === BUILDING.KNIGHT && other.player.id !== playerId
				&& other.knightLevel < moveKnightLevel) {
				other.highlight();
			}
		}
		addMessage("Click an empty intersection on your roads, or a weaker opponent knight to displace it.");
	} else if (moveKnightStage === 2) {
		sendMoveKnightAction(moveKnightFrom, inter.intersectCoordinates);
		exitMoveKnightMode();
	}
}
 
/**
 * Relocate Knight (follow-up): one of my knights was displaced. Highlight the
 * empty intersections the server says it can move to.
 */
var inRelocateKnightMode = false;
 // Key for coordinates the client has already parsed (x, y, z fields).
function parsedHexKey(h) {
	return h.x + "," + h.y + "," + h.z;
}
 
// Key for a raw intersection coordinate as sent by the server. It is run
// through parseHexCoordinates, exactly like parseIntersection does for the
// board, so it matches no matter how the server names the raw fields.
function rawIntersectionKey(raw) {
	return [parsedHexKey(parseHexCoordinates(raw.coord1)),
		parsedHexKey(parseHexCoordinates(raw.coord2)),
		parsedHexKey(parseHexCoordinates(raw.coord3))].sort().join("|");
}
 
function enterRelocateKnightMode(options) {
	inRelocateKnightMode = true;
	var wanted = {};
	for (var k = 0; k < (options || []).length; k++) {
		wanted[rawIntersectionKey(options[k])] = true;
	}
	var matched = 0;
	for (var i = 0; i < board.intersections.length; i++) {
		var c = board.intersections[i].intersectCoordinates;
		var key = [parsedHexKey(c.coord1), parsedHexKey(c.coord2), parsedHexKey(c.coord3)].sort().join("|");
		if (wanted[key]) {
			board.intersections[i].highlight();
			matched++;
		}
	}
	if (matched === 0) {
		console.warn("Relocate knight: none of the server's options matched a board intersection.",
			"options:", options, "example intersection:", board.intersections[0] && board.intersections[0].intersectCoordinates);
	}
}

/*function coordKey(coords) {
	var parts = [];
	for (var i = 0; i < coords.length; i++) {
		parts.push(coords[i].x + "," + coords[i].y + "," + coords[i].z);
	}
	return parts.sort().join("|");
}
 
function enterRelocateKnightMode(options) {
	inRelocateKnightMode = true;
	/*var wanted = {};
	for (var k = 0; k < options.length; k++) {
		wanted[coordKey([options[k].coord1, options[k].coord2, options[k].coord3])] = true;
	}
	for (var i = 0; i < board.intersections.length; i++) {
		//var c = board.intersections[i].intersectCoordinates;
		//if (wanted[coordKey([c.coord1, c.coord2, c.coord3])]) {
			board.intersections[i].highlight();
		
	}
}*/
 
function exitRelocateKnightMode() {
	inRelocateKnightMode = false;
	unHighlightAllIntersections();
}

/**
 * Activate Knight: enter a mode where the player clicks one of their inactive knights.
 */
var inActivateKnightMode = false;

function enterActivateKnightMode() {
	exitBuildMode();
	inActivateKnightMode = true;
	$("#activate-knight-btn").removeClass("btn-default").addClass("btn-danger").val("Cancel");
	addMessage("Click on one of your inactive knights to activate it.");
	for (var i = 0; i < board.intersections.length; i++) {
		var inter = board.intersections[i];
		if (inter.building === BUILDING.KNIGHT && inter.player.id === playerId && !inter.knightActive) {
			inter.highlight();
		}
	}
}

function exitActivateKnightMode() {
	inActivateKnightMode = false;
	$("#activate-knight-btn").removeClass("btn-danger").addClass("btn-default").val("Activate Knight");
	for (var i = 0; i < board.intersections.length; i++) {
		if (board.intersections[i].highlighted) {
			board.intersections[i].unHighlight();
		}
	}
}

/**
 * Promote Knight: enter a mode where the player clicks one of their knights to promote.
 */
var inPromoteKnightMode = false;

function enterPromoteKnightMode() {
	exitBuildMode();
	inPromoteKnightMode = true;
	$("#promote-knight-btn").removeClass("btn-default").addClass("btn-danger").val("Cancel");
	addMessage("Click on one of your knights to promote it.");
	for (var i = 0; i < board.intersections.length; i++) {
		var inter = board.intersections[i];
		if (inter.building === BUILDING.KNIGHT && inter.player.id === playerId && inter.knightLevel < 3) {
			inter.highlight();
		}
	}
}

function exitPromoteKnightMode() {
	inPromoteKnightMode = false;
	$("#promote-knight-btn").removeClass("btn-danger").addClass("btn-default").val("Promote Knight");
	for (var i = 0; i < board.intersections.length; i++) {
		if (board.intersections[i].highlighted) {
			board.intersections[i].unHighlight();
		}
	}
}

/**
 * Intrigue: enter a mode where the player clicks an opponent's knight to displace.
 */
var inDisplaceKnightMode = false;

function enterDisplaceKnightMode() {
	inDisplaceKnightMode = true;
	addMessage("Click on an opponent's knight to displace it (Intrigue).");

	// Highlight intersections that have opponent knights
	for (var i = 0; i < board.intersections.length; i++) {
		var inter = board.intersections[i];
		if (inter.building === BUILDING.KNIGHT && inter.player.id !== playerId) {
			inter.highlight();
		}
	}
}

function exitDisplaceKnightMode() {
	inDisplaceKnightMode = false;
	for (var i = 0; i < board.intersections.length; i++) {
		if (board.intersections[i].highlighted) {
			board.intersections[i].unHighlight();
		}
	}
}

/**
 * Spy: show a modal to pick an opponent to steal a progress card from.
 */
function enterStealProgressCardModal() {
	var bodyHtml = '<p>Select an opponent to steal a random progress card from:</p>'
		+ '<div id="spy-players-list" class="btn-group" data-toggle="buttons"></div>';

	var $modal = createDynamicModal("spy-modal", "Spy", bodyHtml, "Steal Card");
	var selectedTarget = null;

	for (var pid in playersById) {
		if (parseInt(pid) !== playerId) {
			var p = playersById[pid];
			var color = "rgba(" + p.rgbColor.r + "," + p.rgbColor.g + "," + p.rgbColor.b + ",0.4)";
			$("#spy-players-list").append("<label class='btn btn-default' style='background-color: " + color + "'>"
				+ "<input type='radio' name='" + p.id + "' autocomplete='off'>" + p.name + "</label>");
		}
	}

	$("#spy-players-list").find("label").click(function (event) {
		selectedTarget = parseInt($(event.target).find("input").prop("name") || $(event.target).closest("label").find("input").prop("name"));
		$("#spy-modal-confirm").prop("disabled", false);
	});

	$("#spy-modal-confirm").click(function () {
		if (selectedTarget !== null) {
			sendStealProgressCardAction(selectedTarget);
			$modal.modal("hide");
		}
	});

	$modal.on("hidden.bs.modal", function () {
		$modal.remove();
	});

	$modal.modal("show");
}

/**
 * Inventor: enter a mode where the player clicks two hex tiles to swap numbers.
 */
var inventorSelectedHexes = [];

function enterSwapHexNumbersMode() {
	inventorSelectedHexes = [];
	addMessage("Click two hex tiles to swap their number tokens (Inventor). Numbers 2, 6, 8, 12 cannot be swapped.");

	for (var i = 0; i < board.tiles.length; i++) {
		var tile = board.tiles[i];
		// Highlight non-desert tiles with swappable numbers
		if (tile.rollNum && tile.rollNum !== 0
			&& tile.rollNum !== 2 && tile.rollNum !== 6
			&& tile.rollNum !== 8 && tile.rollNum !== 12) {
			tile.highlight();
		}
	}
}

function exitSwapHexNumbersMode() {
	inventorSelectedHexes = [];
	for (var i = 0; i < board.tiles.length; i++) {
		if (board.tiles[i].highlighted) {
			board.tiles[i].unHighlight();
		}
	}
}

/**
 * Resource Monopoly / Trade Monopoly: show a modal to pick a resource.
 * Reusable for both card types via the sendFn parameter.
 */
function enterChooseResourceModal(title, description, sendFn) {
	var resources = ["brick", "wood", "ore", "wheat", "sheep"];
	var circlesHtml = '<p>' + description + '</p><div class="btn-group" data-toggle="buttons" id="res-monopoly-list">';
	for (var i = 0; i < resources.length; i++) {
		circlesHtml += "<label class='btn btn-default' res='" + resources[i] + "'>"
			+ "<input type='radio' autocomplete='off'>" + resources[i].charAt(0).toUpperCase() + resources[i].slice(1) + "</label>";
	}
	circlesHtml += '</div>';

	var $modal = createDynamicModal("res-monopoly-modal", title, circlesHtml, "Confirm");
	var selectedResource = null;

	$("#res-monopoly-list").find("label").click(function (event) {
		selectedResource = $(this).attr("res");
		$("#res-monopoly-modal-confirm").prop("disabled", false);
	});

	$("#res-monopoly-modal-confirm").click(function () {
		if (selectedResource) {
			sendFn(selectedResource);
			$modal.modal("hide");
		}
	});

	$modal.on("hidden.bs.modal", function () {
		$modal.remove();
	});

	$modal.modal("show");
}

/**
 * Master Merchant: show a modal to pick an opponent with more VPs.
 */
function enterChooseOpponentModal(title, description, sendFn) {
	var bodyHtml = '<p>' + description + '</p>'
		+ '<div id="opponent-select-list" class="btn-group" data-toggle="buttons"></div>';

	var $modal = createDynamicModal("opponent-select-modal", title, bodyHtml, "Confirm");
	var selectedTarget = null;

	for (var pid in playersById) {
		if (parseInt(pid) !== playerId) {
			var p = playersById[pid];
			var color = "rgba(" + p.rgbColor.r + "," + p.rgbColor.g + "," + p.rgbColor.b + ",0.4)";
			$("#opponent-select-list").append("<label class='btn btn-default' style='background-color: " + color + "'>"
				+ "<input type='radio' name='" + p.id + "' autocomplete='off'>" + p.name + "</label>");
		}
	}

	$("#opponent-select-list").find("label").click(function (event) {
		selectedTarget = parseInt($(event.target).find("input").prop("name") || $(event.target).closest("label").find("input").prop("name"));
		$("#opponent-select-modal-confirm").prop("disabled", false);
	});

	$("#opponent-select-modal-confirm").click(function () {
		if (selectedTarget !== null) {
			sendFn(selectedTarget);
			$modal.modal("hide");
		}
	});

	$modal.on("hidden.bs.modal", function () {
		$modal.remove();
	});

	$modal.modal("show");
}

/**
 * Deserter: enter a mode where the player clicks an opponent's knight to remove.
 * Similar to displace but for a different card.
 */
var inDeserterMode = false;

function enterDeserterTargetMode() {
	inDeserterMode = true;
	addMessage("Click on an opponent's knight to remove it with Deserter.");

	for (var i = 0; i < board.intersections.length; i++) {
		var inter = board.intersections[i];
		if (inter.knight && inter.knight.owner !== playerId) {
			inter.highlight();
		}
	}
}

function exitDeserterTargetMode() {
	inDeserterMode = false;
	for (var i = 0; i < board.intersections.length; i++) {
		if (board.intersections[i].highlighted) {
			board.intersections[i].unHighlight();
		}
	}
}

/**
 * Merchant: enter a mode where the player clicks a land hex adjacent
 * to one of their buildings to place the merchant pawn.
 */
var inPlaceMerchantMode = false;
var merchantTiles = []; // tiles highlighted by merchant mode, to clean up on exit
 
function enterPlaceMerchantMode() {
	inPlaceMerchantMode = true;
	merchantTiles = [];
	addMessage("Click on a land hex adjacent to your building to place the Merchant.");
 
	for (var i = 0; i < board.tiles.length; i++) {
		var tile = board.tiles[i];
		// Skip sea and desert when the tile-type constants are available.
		// (If they aren't, the server still rejects invalid hexes.)
		if (typeof TILE_TYPE !== "undefined"
			&& (tile.tileType === TILE_TYPE.SEA || tile.tileType === TILE_TYPE.DESERT)) {
			continue;
		}
		// Is this tile one of the three hexes touching any of our buildings?
		// NOTE: an intersection's "coordinates" is its center point; the three
		// adjacent hexes are in "intersectCoordinates".
		var isAdjacent = false;
		for (var j = 0; j < board.intersections.length && !isAdjacent; j++) {
			var inter = board.intersections[j];
			if (inter.building !== BUILDING.NONE && inter.player && inter.player.id === playerId) {
				var hexes = inter.intersectCoordinates;
				var list = [hexes.coord1, hexes.coord2, hexes.coord3];
				for (var h = 0; h < list.length; h++) {
					if (list[h].x === tile.coordinates.x && list[h].y === tile.coordinates.y
						&& list[h].z === tile.coordinates.z) {
						isAdjacent = true;
						break;
					}
				}
			}
		}
		if (isAdjacent) {
			// Highlight the tile and add a click handler
			var numberCircle = $("#" + tile.id + "-wrapper .number-circle");
			numberCircle.addClass("number-circle-highlighted");
			tile.highlighted = true;
			merchantTiles.push(tile);
 
			(function (t, circle) {
				circle.off("click");
				circle.click(function (event) {
					sendPlaceMerchantAction(t.coordinates);
					exitPlaceMerchantMode();
				});
			})(tile, numberCircle);
		}
	}
 
	if (merchantTiles.length === 0) {
		console.warn("Place merchant: no tiles were adjacent to your buildings.");
	}
}
 
function exitPlaceMerchantMode() {
	inPlaceMerchantMode = false;
	for (var i = 0; i < merchantTiles.length; i++) {
		var t = merchantTiles[i];
		$("#" + t.id + "-wrapper .number-circle").off("click").removeClass("number-circle-highlighted");
		if (t.highlighted) {
			t.unHighlight();
		}
	}
	merchantTiles = [];
}


/**
 * Alchemist: show a modal where the player picks red die (1-6) and white die (1-6).
 */
// --- Commodity trade button handler (Trade Level 3) ---
$(document).on("click", ".commodity-trade-btn", function () {
	var toGive = $(this).data("give");
	var toGet = $(this).data("get");
	sendTradeCommodityWithBankAction(toGive, toGet);
});

function enterChooseDiceModal() {
	var bodyHtml = '<p>Choose values for all three dice (1-6 each):</p>'
		+ '<div class="form-group"><label>Red Die:</label>'
		+ '<select id="alchemist-red-die" class="form-control" style="width:80px;display:inline-block;margin-left:8px;">'
		+ '<option value="1">1</option><option value="2">2</option><option value="3">3</option>'
		+ '<option value="4">4</option><option value="5">5</option><option value="6">6</option>'
		+ '</select></div>'
		+ '<div class="form-group"><label>White Die:</label>'
		+ '<select id="alchemist-white-die" class="form-control" style="width:80px;display:inline-block;margin-left:8px;">'
		+ '<option value="1">1</option><option value="2">2</option><option value="3">3</option>'
		+ '<option value="4">4</option><option value="5">5</option><option value="6">6</option>'
		+ '</select></div>'
		+ '<div class="form-group"><label>Event Die:</label>'
		+ '<select id="alchemist-event-die" class="form-control" style="width:120px;display:inline-block;margin-left:8px;">'
		+ '<option value="1">1 (Ship)</option><option value="2">2 (Ship)</option><option value="3">3 (Ship)</option>'
		+ '<option value="4">4 (Trade)</option><option value="5">5 (Politics)</option><option value="6">6 (Science)</option>'
		+ '</select></div>';

	var $modal = createDynamicModal("alchemist-modal", "Alchemist", bodyHtml, "Confirm");
	// Dropdowns always have a valid default value, so enable confirm immediately
	$("#alchemist-modal-confirm").prop("disabled", false);

	$("#alchemist-modal-confirm").click(function () {
		var redDie = parseInt($("#alchemist-red-die").val());
		var whiteDie = parseInt($("#alchemist-white-die").val());
		var eventDie = parseInt($("#alchemist-event-die").val());
		sendChooseDiceAction(redDie, whiteDie, eventDie);
		$modal.modal("hide");
	});

	$modal.on("hidden.bs.modal", function () {
		$modal.remove();
	});

	$modal.modal("show");
}


//////////////////////////////////////////
// Cursed Catan development cards
//////////////////////////////////////////

var CURSED_HELD_CARDS = ["Mao Zedong", "Xi Jinping", "Bing Chilling", "$0.50",
	"Place Where Nothing Happened", "Taiwan", "A Small Amount of Trolling"];

var EXODIA_PIECE_NAMES = ["Right Arm of the Forbidden One", "Left Arm of the Forbidden One",
	"Right Leg of the Forbidden One", "Left Leg of the Forbidden One", "Exodia the Forbidden One"];

/*
 * Redraws the Cursed Catan card panel from the hand data: playable cards
 * (Border Raid, Spy Network), the cards that are only held, social credit and
 * progress towards Exodia.
 */
function updateCursedCardsUI(handData) {
	var cards = handData.devCards || {};
	var borderRaids = cards["Border Raid"] || 0;
	var spyNetworks = cards["Spy Network"] || 0;

	if (playersById[playerId]) {
		playersById[playerId].hand.spyNetwork = spyNetworks;
		playersById[playerId].hand.borderRaid = borderRaids;
	}

	var playable = $("#cursed-playable-cards").empty();
	if (borderRaids > 0) {
		var raid = $("<span class='cursed-card-chip' id='border-raid-chip'></span>");
		raid.append($("<strong></strong>").text("Border Raid"));
		raid.append(document.createTextNode(" \u00d7" + borderRaids));
		raid.append($("<button type='button' class='btn btn-danger btn-xs' id='border-raid-btn'></button>").text("Play"));
		playable.append(raid);
	}
	if (spyNetworks > 0) {
		var spy = $("<span class='cursed-card-chip' id='spy-network-chip'></span>");
		spy.attr("title", "Play it while moving the robber: tick the Spy Network box");
		spy.append($("<strong></strong>").text("Spy Network"));
		spy.append(document.createTextNode(" \u00d7" + spyNetworks));
		playable.append(spy);
	}

	// The Great War deck
	for (var w = 0; w < WAR_CARDS.length; w++) {
		var wc = WAR_CARDS[w];
		var have = cards[wc.name] || 0;
		if (have < 1) {
			continue;
		}
		var chip = $("<span class='cursed-card-chip war-card-chip'></span>").attr("title", wc.help);
		chip.append($("<strong></strong>").text(wc.name));
		chip.append(document.createTextNode(" \u00d7" + have));
		if (wc.id === "secretNuclearTests") {
			chip.append(document.createTextNode(" (counts as a Test Site)"));
		} else {
			chip.append($("<button type='button' class='btn btn-danger btn-xs war-card-play'></button>")
				.attr("data-card", wc.id).text("Play"));
		}
		playable.append(chip);
	}

	var held = $("#cursed-held-cards").empty();
	for (var i = 0; i < CURSED_HELD_CARDS.length; i++) {
		var n = cards[CURSED_HELD_CARDS[i]] || 0;
		if (n > 0) {
			var chip = $("<span class='cursed-card-chip cursed-card-held'></span>");
			chip.text(CURSED_HELD_CARDS[i] + (n > 1 ? " \u00d7" + n : ""));
			held.append(chip);
		}
	}

	var pieces = 0;
	for (var j = 0; j < EXODIA_PIECE_NAMES.length; j++) {
		if ((cards[EXODIA_PIECE_NAMES[j]] || 0) > 0) {
			pieces++;
			var piece = $("<span class='cursed-card-chip cursed-card-held'></span>").text(EXODIA_PIECE_NAMES[j]);
			held.append(piece);
		}
	}
	$("#exodia-progress").text(pieces + "/5");
	$("#social-credit-total").text(handData.socialCredit !== undefined ? handData.socialCredit : 0);
}

$(document).on("click", "#border-raid-btn", function () {
	sendPlayBorderRaidAction();
});

/*
 * Spy Network: while moving the robber, a holder can tick a box to ignore
 * fortresses. The server checks that the card may be played.
 */
function showSpyNetworkOption() {
	var me = playersById[playerId];
	if (gameSettings && gameSettings.isCursedCatan && me && me.hand.spyNetwork > 0) {
		$("#spy-network-option").removeClass("hidden");
	}
}

function hideSpyNetworkOption() {
	$("#spy-network-option").addClass("hidden");
	$("#spy-network-toggle").prop("checked", false);
}

function spyNetworkSelected() {
	return $("#spy-network-toggle").is(":checked");
}

/*
 * Border Raid: pick an opponent's road or fortress to destroy. Opponent roads
 * are highlighted, and so are tiles with an opponent's fortress.
 */
var inBorderRaidMode = false;

function opponentFortresses(tile) {
	var found = [];
	var structures = tile.structures || [];
	for (var i = 0; i < structures.length; i++) {
		if (structures[i].type === "fortress" && structures[i].player !== playerId) {
			found.push(structures[i]);
		}
	}
	return found;
}

function enterBorderRaidMode() {
	exitBorderRaidMode();
	inBorderRaidMode = true;
	addMessage("Border Raid: click an opponent's road or fortress to destroy it.");

	for (var i = 0; i < board.paths.length; i++) {
		var path = board.paths[i];
		if (path.containsRoad && path.player && path.player.id !== playerId) {
			path.highlight();
		}
	}

	for (var t = 0; t < board.tiles.length; t++) {
		var tile = board.tiles[t];
		var targets = opponentFortresses(tile);
		if (targets.length > 0) {
			highlightBorderRaidTile(tile, targets);
		}
	}
}

function highlightBorderRaidTile(tile, targets) {
	var circle = $("#" + tile.id + "-wrapper .number-circle");
	circle.addClass("number-circle-highlighted border-raid-tile");
	circle.off("click.borderRaid").on("click.borderRaid", function () {
		var chosen = targets[0];
		if (targets.length > 1) {
			chosen = null;
			for (var i = 0; i < targets.length && chosen === null; i++) {
				var owner = playersById[targets[i].player];
				if (window.confirm("Destroy " + (owner ? owner.name : "this player") + "'s fortress?")) {
					chosen = targets[i];
				}
			}
			if (chosen === null) {
				return;
			}
		}
		sendBorderRaidFortressAction(tile.coordinates, chosen.player);
		exitBorderRaidMode();
	});
}

function exitBorderRaidMode() {
	inBorderRaidMode = false;
	for (var i = 0; i < board.paths.length; i++) {
		if (board.paths[i].highlighted) {
			board.paths[i].unHighlight();
		}
	}
	$(".border-raid-tile").off("click.borderRaid")
		.removeClass("number-circle-highlighted border-raid-tile");
}


//////////////////////////////////////////
// Cursed Catan: the Great War
//////////////////////////////////////////

// The war section of the game state, or null in peacetime
var warData = null;
// The player's hand from the latest state (resources, bombs, ...)
var lastHandData = {};
// How the war ended, once it is over
var warOutcome = null;

var NUCLEAR_WINTER_ROLLS = [null, null, "6", "5-6", "4-6", "3-6", "2-6"];
var NUCLEAR_WINTER_NOTES = {
	4: "Fallout: sheep tiles become desert",
	5: "Fallout: wheat tiles become desert",
	6: "GAME OVER"
};

function factionChip(name) {
	return $("<span class='faction-chip'></span>").addClass("faction-" + name).text(name);
}

/*
 * Draws the war's panel: factions with their Morale, the Nuclear Winter track
 * and Sanctions. Replaces the March of Industry strip once the war begins.
 */
function drawWarPanel() {
	$("#war-panel").remove();
	$("#war-build-note").remove();
	if (!warData) {
		return;
	}
	var panel = $("<div id='war-panel' style='margin-top:8px;'></div>");
	panel.append($("<p></p>").append($("<strong></strong>").text("The Great War")).append(" &mdash; you fight for ")
		.append(factionChip(warData.myFaction)));

	for (var i = 0; i < warData.factions.length; i++) {
		var f = warData.factions[i];
		var names = [];
		for (var j = 0; j < f.players.length; j++) {
			var pl = playersById[f.players[j]];
			names.push(pl ? pl.name : "?");
		}
		var row = $("<div class='morale-row'></div>");
		row.append(factionChip(f.name));
		row.append(document.createTextNode(" Morale " + f.morale + " \u00b7 " + f.numUnits + " units \u00b7 "));
		row.append($("<span class='text-muted'></span>").text(names.join(", ")));
		panel.append(row);
	}

	panel.append($("<p style='margin-top:6px;'></p>").append($("<strong></strong>").text("Nuclear Winter")));
	var track = $("<div></div>");
	for (var n = 1; n <= 6; n++) {
		var state = n === warData.nuclearWinter ? "current" : (n < warData.nuclearWinter ? "past" : "future");
		var bg = state === "current" ? "#333" : (state === "past" ? "#c58b8b" : "#f3ecd9");
		var fg = state === "current" ? "#fff" : "#444";
		var space = $("<span class='nw-space'></span>").css({ background: bg, color: fg }).text(n);
		if (NUCLEAR_WINTER_NOTES[n]) {
			space.attr("title", NUCLEAR_WINTER_NOTES[n]);
		}
		track.append(space);
	}
	panel.append(track);
	if (warData.nuclearWinterRollNeeded) {
		panel.append($("<p class='text-muted' style='font-size:11px;'></p>")
			.text("Each Atomic Bomb: roll " + warData.nuclearWinterRollNeeded + "+ to advance. Position 4: sheep become desert; "
				+ "5: wheat; 6: the game ends in a draw."));
	}
	if (warData.sanctioned) {
		panel.append($("<p class='text-danger'></p>").text(warData.sanctioned + " is under Sanctions: no maritime trading."));
	}
	if (longestTurnPlayerId >= 0 && playersById[longestTurnPlayerId]) {
		panel.append($("<p id='longest-turn-info'></p>").append($("<strong></strong>").text("Longest Turn: "))
			.append(document.createTextNode(playersById[longestTurnPlayerId].name + " (" + longestTurnSeconds + "s, \u22122 VP)")));
	}
	panel.append(buildTechTree());
	panel.append(buildBombSection());
	panel.append(buildTeamSection());
	$("#game-stats-container").append(panel);

	// Normal construction has stopped
	var note = $("<div id='war-build-note' class='alert alert-warning' style='margin:6px;'></div>")
		.text("Normal construction has stopped during the Great War. Fortresses and test sites can still be built.");
	$("#build-tab").prepend(note);
}

/*
 * Draws each faction's units on the tiles they stand on.
 */
function drawWarUnits() {
	$(".tile-units").remove();
	$(".tile-devastation").remove();
	if (!warData) {
		return;
	}
	for (var d = 0; d < (warData.devastation || []).length; d++) {
		var dev = warData.devastation[d];
		var devId = "tile-x-" + dev.x + "y-" + dev.y + "z-" + dev.z;
		$("#" + devId + "-wrapper").append($("<div class='tile-devastation'></div>")
			.append($("<span></span>").attr("title", "Devastation: at 3 the tile becomes wasteland, and it produces nothing meanwhile")
				.text("devastated " + dev.points + "/3")));
	}
	var byTile = {};
	for (var i = 0; i < warData.units.length; i++) {
		var u = warData.units[i];
		var id = "tile-x-" + u.x + "y-" + u.y + "z-" + u.z;
		if (!byTile[id]) {
			byTile[id] = $("<div class='tile-units'></div>");
		}
		var text = [];
		var letters = { infantry: "I", artillery: "A", tank: "T", aircraft: "F" };
		for (var type in u.units) {
			if (u.units.hasOwnProperty(type)) {
				text.push((letters[type] || "?") + u.units[type]);
			}
		}
		if (u.entrenched) {
			text.push("dug in");
		}
		byTile[id].append(factionChip(u.faction).attr("title", u.faction + ": " + text.join(" ")).text(u.faction + " " + text.join(" ")));
	}
	for (var tileId in byTile) {
		if (byTile.hasOwnProperty(tileId)) {
			$("#" + tileId + "-wrapper").append(byTile[tileId]);
		}
	}
}

// ---- Deploying the starting forces

var inDeployMode = false;
var deployOwed = {};
var deployTiles = [];
var deployPlaced = [];
var deployUnit = null;

function deployRemaining(type) {
	var left = deployOwed[type] || 0;
	for (var i = 0; i < deployPlaced.length; i++) {
		if (deployPlaced[i].unit === type) {
			left--;
		}
	}
	return left;
}

function deployAllPlaced() {
	for (var type in deployOwed) {
		if (deployOwed.hasOwnProperty(type) && deployRemaining(type) !== 0) {
			return false;
		}
	}
	return true;
}

/*
 * Starts (or, if the state was just refreshed, keeps going with) the
 * deployment of the starting forces.
 * @param units - how many of each unit type to place, e.g. {infantry: 2}
 * @param tiles - the coordinates of the tiles that may be used
 */
function enterDeployMode(units, tiles) {
	var same = inDeployMode && JSON.stringify(units) === JSON.stringify(deployOwed);
	if (!same) {
		deployPlaced = [];
		deployUnit = null;
	}
	deployOwed = units || {};
	deployTiles = tiles || [];
	inDeployMode = true;
	redrawDeployPanel();
	highlightDeployTiles();
}

function redrawDeployPanel() {
	var me = warData ? warData.myFaction : "";
	$("#deploy-faction").empty().append(me ? factionChip(me) : "");
	var unitsDiv = $("#deploy-units").empty();
	var first = null;
	for (var type in deployOwed) {
		if (!deployOwed.hasOwnProperty(type)) {
			continue;
		}
		var left = deployRemaining(type);
		if (first === null && left > 0) {
			first = type;
		}
		var btn = $("<button type='button' class='btn btn-default btn-xs btn-unit'></button>")
			.attr("data-unit", type).text(type + ": " + left + " left");
		unitsDiv.append(btn);
	}
	if (deployUnit === null || deployRemaining(deployUnit) <= 0) {
		deployUnit = first;
	}
	unitsDiv.children().each(function () {
		$(this).toggleClass("active", $(this).attr("data-unit") === deployUnit);
	});
	var placed = $("#deploy-placed").empty();
	for (var i = 0; i < deployPlaced.length; i++) {
		var p = deployPlaced[i];
		placed.append($("<div class='text-muted' style='font-size:12px;'></div>")
			.text(p.unit + " on " + describeTile(p.tile)));
	}
	$("#deploy-confirm-btn").prop("disabled", !deployAllPlaced());
	$("#deploy-panel").removeClass("hidden");
}

function describeTile(coord) {
	for (var i = 0; i < board.tiles.length; i++) {
		var c = board.tiles[i].coordinates;
		if (c.x === coord.x && c.y === coord.y && c.z === coord.z) {
			var t = board.tiles[i];
			return "the " + (t.number ? t.number : "") + " tile (" + coord.x + "," + coord.y + "," + coord.z + ")";
		}
	}
	return "(" + coord.x + "," + coord.y + "," + coord.z + ")";
}

function highlightDeployTiles() {
	$(".deploy-tile").off("click.deploy").removeClass("number-circle-highlighted deploy-tile");
	for (var i = 0; i < board.tiles.length; i++) {
		var tile = board.tiles[i];
		for (var j = 0; j < deployTiles.length; j++) {
			var c = deployTiles[j];
			if (tile.coordinates.x === c.x && tile.coordinates.y === c.y && tile.coordinates.z === c.z) {
				(function (tile) {
					var circle = $("#" + tile.id + "-wrapper .number-circle");
					circle.addClass("number-circle-highlighted deploy-tile");
					circle.off("click.deploy").on("click.deploy", function () {
						if (deployUnit && deployRemaining(deployUnit) > 0) {
							deployPlaced.push({ tile: tile.coordinates, unit: deployUnit });
							redrawDeployPanel();
						}
					});
				})(tile);
			}
		}
	}
}

function exitDeployMode() {
	inDeployMode = false;
	deployPlaced = [];
	deployUnit = null;
	$("#deploy-panel").addClass("hidden");
	$(".deploy-tile").off("click.deploy").removeClass("number-circle-highlighted deploy-tile");
}

$(document).on("click", "#deploy-units .btn-unit", function () {
	deployUnit = $(this).attr("data-unit");
	redrawDeployPanel();
});

$(document).on("click", "#deploy-undo-btn", function () {
	deployPlaced.pop();
	redrawDeployPanel();
});

$(document).on("click", "#deploy-confirm-btn", function () {
	if (!deployAllPlaced()) {
		return;
	}
	// Merge placements of the same unit on the same tile
	var merged = [];
	for (var i = 0; i < deployPlaced.length; i++) {
		var p = deployPlaced[i];
		var found = null;
		for (var j = 0; j < merged.length; j++) {
			var m = merged[j];
			if (m.unit === p.unit && m.tile.x === p.tile.x && m.tile.y === p.tile.y && m.tile.z === p.tile.z) {
				found = m;
			}
		}
		if (found) {
			found.count++;
		} else {
			merged.push({ tile: p.tile, unit: p.unit, count: 1 });
		}
	}
	sendDeployUnitsAction(merged);
	exitDeployMode();
});


// ---- Military Technology

var TECH_LINES = [
	{ branch: "trunk", title: "Start" },
	{ branch: "tanks", title: "Tanks" },
	{ branch: "infantry-artillery", title: "Infantry/Artillery" },
	{ branch: "aircraft", title: "Aircraft" },
	{ branch: "nuclear", title: "Nuclear Weapons" }
];

function myFactionData() {
	if (!warData) {
		return null;
	}
	for (var i = 0; i < warData.factions.length; i++) {
		if (warData.factions[i].name === warData.myFaction) {
			return warData.factions[i];
		}
	}
	return null;
}

/*
 * Draws the faction's technology tree: researched nodes, nodes that can be
 * researched now (click one), and locked nodes.
 */
function buildTechTree() {
	var mine = myFactionData();
	var done = {};
	var mineTech = mine.tech || [];
	for (var i = 0; i < mineTech.length; i++) {
		done[mineTech[i]] = true;
	}
	var wrap = $("<div id='tech-wrap'></div>");
	wrap.append($("<p style='margin-top:6px;'></p>").append($("<strong></strong>").text("Military Technology"))
		.append(document.createTextNode(" \u00b7 banked Research Points: " + mine.researchPoints)));

	var tree = $("<div id='tech-tree'></div>");
	var conventional = $("<div class='tech-block'></div>");
	var lines = $("<div class='tech-lines'></div>");
	var nuclear = $("<div class='tech-block'></div>");
	for (var l = 0; l < TECH_LINES.length; l++) {
		var line = $("<div class='tech-line'></div>").append($("<div class='tech-line-title'></div>").text(TECH_LINES[l].title));
		for (var t = 0; t < (warData.techTree || []).length; t++) {
			var node = warData.techTree[t];
			if (node.branch !== TECH_LINES[l].branch) {
				continue;
			}
			var state = done[node.id] ? "done" : ((!node.requires || done[node.requires]) ? "available" : "locked");
			line.append($("<div class='tech-node'></div>").addClass("tech-" + state).attr("data-node", node.id)
				.attr("title", node.label).text(node.label));
		}
		if (TECH_LINES[l].branch === "trunk") {
			conventional.append(line);
		} else if (TECH_LINES[l].branch === "nuclear") {
			nuclear.append(line);
		} else {
			lines.append(line);
		}
	}
	conventional.append(lines);
	tree.append(conventional).append(nuclear);
	wrap.append(tree);
	wrap.append($("<p class='text-muted' style='font-size:11px;'></p>")
		.text("Click a highlighted node to research it (3 resources of your choice). Benefits apply to your whole faction."));
	return wrap;
}

var researchNode = null;
var researchPay = {};
var PAYABLE_RESOURCES = ["brick", "wood", "ore", "wheat", "sheep", "concrete", "uranium"];

function researchPayTotal() {
	var total = 0;
	for (var r in researchPay) {
		if (researchPay.hasOwnProperty(r)) {
			total += researchPay[r];
		}
	}
	return total;
}

function startResearch(nodeId) {
	var mine = myFactionData();
	if (mine.researchPoints > 0) {
		if (window.confirm("Spend a banked Research Point on this technology?")) {
			sendResearchAction(nodeId, null);
		}
		return;
	}
	researchNode = nodeId;
	researchPay = {};
	var name = nodeId;
	for (var i = 0; i < warData.techTree.length; i++) {
		if (warData.techTree[i].id === nodeId) {
			name = warData.techTree[i].label;
		}
	}
	$("#research-node-name").text(name);
	var rows = $("#research-pay-rows").empty();
	var held = lastHandData.resources || {};
	for (var r = 0; r < PAYABLE_RESOURCES.length; r++) {
		var res = PAYABLE_RESOURCES[r];
		var have = held[res] || 0;
		if (have < 1) {
			continue;
		}
		var row = $("<div style='margin:2px 0;'></div>");
		row.append($("<span style='display:inline-block; width:90px;'></span>").text(res + " (" + have + ")"));
		row.append($("<input type='number' min='0' class='research-pay-input' style='width:60px;'>")
			.attr("data-res", res).attr("max", Math.min(3, have)).val(0));
		rows.append(row);
	}
	updateResearchPay();
	$("#research-modal").modal("show");
}

function updateResearchPay() {
	researchPay = {};
	var held = lastHandData.resources || {};
	var valid = true;
	$("#research-pay-rows .research-pay-input").each(function () {
		var n = parseInt($(this).val(), 10) || 0;
		var res = $(this).attr("data-res");
		if (n < 0 || n > (held[res] || 0)) {
			valid = false;
		}
		if (n > 0) {
			researchPay[res] = n;
		}
	});
	var total = researchPayTotal();
	$("#research-pay-total").text(total);
	$("#research-confirm-btn").prop("disabled", !(valid && total === 3));
}

$(document).on("click", "#tech-tree .tech-available", function () {
	startResearch($(this).attr("data-node"));
});

$(document).on("input change", ".research-pay-input", updateResearchPay);

$(document).on("click", "#research-confirm-btn", function () {
	if (researchPayTotal() !== 3) {
		return;
	}
	sendResearchAction(researchNode, researchPay);
	$("#research-modal").modal("hide");
});

// ---- Atomic bombs and forfeiting

var inLaunchMode = false;

function buildBombSection() {
	var mine = myFactionData();
	var section = $("<div id='bomb-section' style='margin-top:6px;'></div>");
	var bombs = lastHandData.numBombs || 0;
	var hasBombTech = (mine.tech || []).indexOf("unlockAtomicBombs") >= 0;
	section.append($("<p></p>").append($("<strong></strong>").text("Atomic Bombs: "))
		.append(document.createTextNode(bombs + " in your hand")));
	if (hasBombTech) {
		section.append($("<button type='button' class='btn btn-warning btn-xs' id='buy-bomb-btn'></button>")
			.text("Buy a bomb (3 uranium + 3 ore, needs a Test Site)"));
	} else {
		section.append($("<p class='text-muted' style='font-size:11px;'></p>")
			.text("Research Unlock Atomic Bombs (Nuclear Weapons) to buy bombs."));
	}
	if (bombs > 0) {
		section.append($("<button type='button' class='btn btn-danger btn-xs' id='launch-bomb-btn'></button>").text("Launch a bomb"));
	}
	section.append($("<button type='button' class='btn btn-default btn-xs' id='forfeit-btn'></button>")
		.attr("title", "Only at the start of your turn, before you roll").text("Forfeit"));
	return section;
}

function enterLaunchMode() {
	exitLaunchMode();
	inLaunchMode = true;
	$("#launch-panel").removeClass("hidden");
	for (var i = 0; i < board.tiles.length; i++) {
		var tile = board.tiles[i];
		if (tile.tileType === TILE_TYPE.SEA) {
			continue;
		}
		(function (tile) {
			var circle = $("#" + tile.id + "-wrapper .number-circle");
			circle.addClass("number-circle-highlighted launch-tile");
			circle.off("click.launch").on("click.launch", function () {
				if (window.confirm("Launch an Atomic Bomb at this tile?")) {
					sendLaunchBombAction(tile.coordinates);
					exitLaunchMode();
				}
			});
		})(tile);
	}
}

function exitLaunchMode() {
	inLaunchMode = false;
	$("#launch-panel").addClass("hidden");
	$(".launch-tile").off("click.launch").removeClass("number-circle-highlighted launch-tile");
}

$(document).on("click", "#buy-bomb-btn", function () {
	sendBuyBombAction();
});

$(document).on("click", "#launch-bomb-btn", enterLaunchMode);
$(document).on("click", "#launch-cancel-btn", exitLaunchMode);

$(document).on("click", "#forfeit-btn", function () {
	if (window.confirm("Forfeit? You will be out of the war.")) {
		sendForfeitAction();
	}
});


//////////////////////////////////////////
// Cursed Catan: war actions (units, movement, combat)
//////////////////////////////////////////

var warMode = null;   // "build", "move", "entrench", "fight" or null
var warPick = null;   // the tile chosen first (move, fight)
var buildChoice = null;

var UNIT_OPTIONS = [
	{ unit: "infantry", with: "wheat", label: "Infantry (2 wheat)" },
	{ unit: "infantry", with: "sheep", label: "Infantry (2 sheep)" },
	{ unit: "artillery", with: "sheep", label: "Artillery (sheep + ore)" },
	{ unit: "artillery", with: "wheat", label: "Artillery (wheat + ore)" },
	{ unit: "tank", with: null, label: "Tank (wheat + 2 ore)" },
	{ unit: "aircraft", with: null, label: "Aircraft (2 wood + ore)" }
];
var GROUND_UNITS = ["infantry", "artillery", "tank"];

/*
 * Whether two tiles touch: the centres of neighbouring tiles are one tile
 * width apart.
 */
function tilesAdjacent(a, b) {
	function cx(c) { return -0.5 * c.x + c.y - 0.5 * c.z; }
	function cy(c) { return (Math.sqrt(3) / 2) * (c.z - c.x); }
	var d = Math.sqrt(Math.pow(cx(a) - cx(b), 2) + Math.pow(cy(a) - cy(b), 2));
	return Math.abs(d - 1) < 0.01;
}

function sameCoord(a, b) {
	return a.x === b.x && a.y === b.y && a.z === b.z;
}

function isLandTile(tile) {
	return tile.tileType !== TILE_TYPE.SEA;
}

/* My faction's units on the tile: {units, canMove, entrenched}, or null. */
function myUnitsOn(coord) {
	if (!warData) {
		return null;
	}
	for (var i = 0; i < warData.units.length; i++) {
		var u = warData.units[i];
		if (u.faction === warData.myFaction && sameCoord(u, coord)) {
			return u;
		}
	}
	return null;
}

function canMoveTotal(coord, groundOnly) {
	var u = myUnitsOn(coord);
	var total = 0;
	if (u) {
		for (var type in u.canMove) {
			if (u.canMove.hasOwnProperty(type) && (!groundOnly || GROUND_UNITS.indexOf(type) >= 0)) {
				total += u.canMove[type];
			}
		}
	}
	return total;
}

function iAmEliminated() {
	var me = playersById[playerId];
	return !!(me && me.eliminated);
}

/*
 * Shows the war actions panel on my turn in the war, and re-marks the tiles
 * of the current mode (the board is rebuilt on every refresh).
 */
function refreshWarActions() {
	var mine = !!(warData && currentPlayerTurn === playerId && !iAmEliminated()
		&& !gameStateData_hasWinner());
	if (!mine) {
		clearWarMode();
		$("#war-actions").addClass("hidden");
		return;
	}
	$("#war-actions-faction").empty().append(factionChip(warData.myFaction));
	$("#war-actions").removeClass("hidden");
	if (warMode) {
		markWarTiles();
	}
}

function gameStateData_hasWinner() {
	return $("#winner-modal").hasClass("in");
}

function setWarMode(mode) {
	var same = warMode === mode;
	clearWarMode();
	if (same) {
		return;
	}
	warMode = mode;
	warPick = null;
	$(".war-mode-btn").each(function () {
		$(this).toggleClass("active", $(this).attr("data-mode") === mode);
	});
	renderWarForm();
	markWarTiles();
}

function clearWarMode() {
	warMode = null;
	warPick = null;
	warCard = null;
	$(".war-mode-btn").removeClass("active");
	$("#war-hint").empty();
	$("#war-form").empty();
	$(".war-tile").off("click.war").removeClass("number-circle-highlighted war-tile");
}

/* Marks the tiles that can be clicked in the current mode. */
function markWarTiles() {
	$(".war-tile").off("click.war").removeClass("number-circle-highlighted war-tile");
	for (var i = 0; i < board.tiles.length; i++) {
		var tile = board.tiles[i];
		if (!isLandTile(tile) || !warTileUsable(tile)) {
			continue;
		}
		(function (tile) {
			var circle = $("#" + tile.id + "-wrapper .number-circle");
			circle.addClass("number-circle-highlighted war-tile");
			circle.off("click.war").on("click.war", function () {
				warTileClicked(tile);
			});
		})(tile);
	}
}

function warTileUsable(tile) {
	var c = tile.coordinates;
	switch (warMode) {
		case "build":
			return !!buildChoice;
		case "move":
			if (!warPick) {
				return canMoveTotal(c, false) > 0;
			}
			return tilesAdjacent(warPick, c) || (warPickHasAircraft() && !sameCoord(warPick, c));
		case "entrench":
			return canMoveTotal(c, true) > 0;
		case "fight":
			return !warPick && !!myUnitsOn(c);
		case "card":
			return !!warCard && warCardTileOk(tile);
		default:
			return false;
	}
}

function warPickHasAircraft() {
	var u = warPick ? myUnitsOn(warPick) : null;
	return !!(u && u.canMove.aircraft > 0);
}

function warTileClicked(tile) {
	var c = tile.coordinates;
	if (warMode === "build") {
		sendBuildUnitAction(buildChoice.unit, c, buildChoice.with);
	} else if (warMode === "entrench") {
		sendEntrenchAction(c);
		clearWarMode();
	} else if (warMode === "move") {
		if (!warPick) {
			warPick = c;
			renderWarForm();
			markWarTiles();
		} else {
			var units = {};
			$("#war-form .war-unit-input").each(function () {
				var n = parseInt($(this).val(), 10) || 0;
				if (n > 0) {
					units[$(this).attr("data-unit")] = n;
				}
			});
			sendMoveUnitsAction(warPick, c, units);
			clearWarMode();
		}
	} else if (warMode === "fight") {
		warPick = c;
		renderWarForm();
		markWarTiles();
	} else if (warMode === "card") {
		warCardTileClicked(tile);
	}
}

function numberField(unit, max, value) {
	return $("<input type='number' class='war-unit-input' min='0'>").attr("data-unit", unit).attr("max", max).val(value);
}

function renderWarForm() {
	var form = $("#war-form").empty();
	var hint = $("#war-hint").empty();
	if (warMode === "build") {
		hint.text(buildChoice ? "Click a tile next to one of your buildings." : "Choose a unit, then click a tile.");
		for (var i = 0; i < UNIT_OPTIONS.length; i++) {
			var o = UNIT_OPTIONS[i];
			var btn = $("<button type='button' class='btn btn-default btn-xs build-unit-btn' style='margin:1px;'></button>")
				.text(o.label).attr("data-index", i);
			if (buildChoice && buildChoice.unit === o.unit && buildChoice.with === o.with) {
				btn.addClass("active");
			}
			form.append(btn);
		}
	} else if (warMode === "move") {
		if (!warPick) {
			hint.text("Click a tile with units that can move.");
		} else {
			hint.text("Choose how many to move, then click the tile they go to (one tile away; aircraft go anywhere).");
			var u = myUnitsOn(warPick);
			for (var type in u.canMove) {
				if (u.canMove.hasOwnProperty(type) && u.canMove[type] > 0) {
					form.append($("<div class='war-field'></div>").append(document.createTextNode(type + " (" + u.canMove[type] + ") "))
						.append(numberField(type, u.canMove[type], u.canMove[type])));
				}
			}
		}
	} else if (warMode === "entrench") {
		hint.text("Click a tile with ground troops that have not moved this turn. Entrenched defenders make attackers roll -1.");
	} else if (warMode === "fight") {
		if (!warPick) {
			hint.text("Click a tile where your units are.");
		} else {
			hint.text("Choose which units attack buildings (the rest fight troops), then Fight.");
			var mine = myUnitsOn(warPick);
			var total = mine ? mine.units : {};
			for (var t in total) {
				if (total.hasOwnProperty(t)) {
					form.append($("<div class='war-field'></div>").append(document.createTextNode(t + " (" + total[t] + ") attack buildings: "))
						.append(numberField(t, total[t], 0)));
				}
			}
			var select = $("<select id='war-enemy' class='form-control input-sm' style='margin:4px 0;'></select>")
				.append($("<option value=''></option>").text("Enemy: automatic"));
			for (var f = 0; f < warData.factions.length; f++) {
				if (warData.factions[f].name !== warData.myFaction) {
					select.append($("<option></option>").val(warData.factions[f].name).text("Enemy: " + warData.factions[f].name));
				}
			}
			form.append(select);
			form.append($("<button type='button' class='btn btn-danger btn-xs' id='war-fight-btn'></button>").text("Fight!"));
		}
	}
}

$(document).on("click", ".war-mode-btn", function () {
	setWarMode($(this).attr("data-mode"));
});

$(document).on("click", "#war-cancel-btn", clearWarMode);

$(document).on("click", ".build-unit-btn", function () {
	buildChoice = UNIT_OPTIONS[parseInt($(this).attr("data-index"), 10)];
	renderWarForm();
	markWarTiles();
});

$(document).on("click", "#war-fight-btn", function () {
	var buildings = {};
	$("#war-form .war-unit-input").each(function () {
		var n = parseInt($(this).val(), 10) || 0;
		if (n > 0) {
			buildings[$(this).attr("data-unit")] = n;
		}
	});
	sendDeclareCombatAction(warPick, buildings, $("#war-enemy").val());
	clearWarMode();
});


function drawWarOutcome() {
	$("#war-panel").remove();
	$("#war-outcome").remove();
	$("#game-stats-container").append($("<p id='war-outcome'></p>").text(warOutcome));
}

// ---- Rebuilding and repairing

var inRebuildMode = false;

function damagedOwnBuildings() {
	var list = [];
	for (var i = 0; i < board.intersections.length; i++) {
		var inter = board.intersections[i];
		if (inter.building !== BUILDING.NONE && inter.building !== BUILDING.KNIGHT && inter.player
			&& inter.player.id === playerId && !inter.occupiedBy
			&& (inter.ruined || (inter.maxHp && inter.hp < inter.maxHp))) {
			list.push(inter);
		}
	}
	return list;
}

function enterRebuildMode() {
	exitBuildMode();
	var list = damagedOwnBuildings();
	if (list.length === 0) {
		addMessage("You have no ruined or damaged buildings that you can rebuild (an occupied building must be liberated first).");
		return;
	}
	for (var i = 0; i < list.length; i++) {
		list[i].highlight();
	}
	inRebuildMode = true;
	$("#rebuild-btn").removeClass("btn-default").addClass("btn-danger").val("Cancel");
	addMessage("Click a ruined or damaged building of yours to rebuild or repair it.");
}

function exitRebuildMode() {
	inRebuildMode = false;
	$("#rebuild-btn").removeClass("btn-danger").addClass("btn-default").val("Rebuild / Repair");
	unHighlightAllIntersections();
}

/*
 * Cities and factories can be paid for in two ways; ask which.
 */
function handleRebuildClick(inter) {
	var how = null;
	if (inter.building === BUILDING.CITY) {
		how = window.confirm("Pay with ore? OK = 1 brick + 1 ore. Cancel = 1 brick + 1 concrete.") ? "ore" : "concrete";
	} else if (inter.building === BUILDING.FACTORY) {
		how = window.confirm("Pay with brick? OK = 2 brick. Cancel = 2 concrete.") ? "brick" : "concrete";
	}
	sendRebuildAction(inter.intersectCoordinates, how);
	exitRebuildMode();
}

$("#rebuild-btn").click(function () {
	if (inRebuildMode) {
		exitRebuildMode();
	} else {
		enterRebuildMode();
	}
});


//////////////////////////////////////////
// Cursed Catan: the Great War deck
//////////////////////////////////////////

var WAR_CARDS = [
	{ id: "mercenaries", name: "Mercenaries", help: "Place 1 tank or 1 aircraft on any tile", tiles: "land" },
	{ id: "marines", name: "Marines", help: "Place 2 infantry on a coastal tile", tiles: "coastal" },
	{ id: "copium", name: "Copium", help: "Your faction's Morale +2", tiles: null },
	{ id: "desertion", name: "Desertion", help: "Remove 1 enemy infantry or artillery", tiles: "enemy-ground" },
	{ id: "industrialSabotage", name: "Industrial Sabotage", help: "Steal 2 cards from a player of an enemy faction", tiles: null },
	{ id: "redacted", name: "[REDACTED]", help: "Add 2 Devastation to any tile", tiles: "devastatable" },
	{ id: "propaganda", name: "Propaganda", help: "An enemy faction's Morale -1", tiles: null },
	{ id: "firebombs", name: "Firebombs", help: "Add 1 Devastation to any tile", tiles: "devastatable" },
	{ id: "tankBuster", name: "Tank Buster", help: "Remove 1 enemy tank", tiles: "enemy-tank" },
	{ id: "ackAckGuns", name: "Ack-Ack Guns", help: "Remove 1 enemy aircraft", tiles: "enemy-aircraft" },
	{ id: "reforestation", name: "Reforestation", help: "Remove 1 Devastation from any tile", tiles: "devastated" },
	{ id: "science", name: "Science!", help: "Gain 2 Research Points", tiles: null },
	{ id: "secretNuclearTests", name: "Secret Nuclear Tests", help: "Counts as a Test Site while you hold it", tiles: null }
];

var warCard = null;   // the card being played, while a tile is chosen

function warCardById(id) {
	for (var i = 0; i < WAR_CARDS.length; i++) {
		if (WAR_CARDS[i].id === id) {
			return WAR_CARDS[i];
		}
	}
	return null;
}

function sendPlayWarCardAction(params) {
	params.requestType = "action";
	params.action = "playWarCard";
	webSocket.send(JSON.stringify(params));
}

/* Names of the other factions in the war. */
function enemyFactions() {
	var list = [];
	for (var i = 0; i < warData.factions.length; i++) {
		if (warData.factions[i].name !== warData.myFaction) {
			list.push(warData.factions[i]);
		}
	}
	return list;
}

/* Which enemy factions have this kind of unit on the tile. */
function enemiesWith(coord, types) {
	var found = [];
	for (var i = 0; i < warData.units.length; i++) {
		var u = warData.units[i];
		if (u.faction === warData.myFaction || !sameCoord(u, coord)) {
			continue;
		}
		for (var t = 0; t < types.length; t++) {
			if (u.units[types[t]] > 0 && found.indexOf(u.faction) < 0) {
				found.push(u.faction);
			}
		}
	}
	return found;
}

function isCoastalTile(tile) {
	for (var i = 0; i < board.tiles.length; i++) {
		if (board.tiles[i].tileType === TILE_TYPE.SEA && tilesAdjacent(board.tiles[i].coordinates, tile.coordinates)) {
			return true;
		}
	}
	return false;
}

function hasDevastation(coord) {
	for (var i = 0; i < (warData.devastation || []).length; i++) {
		if (sameCoord(warData.devastation[i], coord)) {
			return true;
		}
	}
	return false;
}

/* Whether a tile can be the target of the war card being played. */
function warCardTileOk(tile) {
	var c = tile.coordinates;
	switch (warCard.tiles) {
		case "land":
			return true;
		case "coastal":
			return isCoastalTile(tile);
		case "devastatable":
			return tile.tileType !== TILE_TYPE.DESERT && tile.tileType !== TILE_TYPE.WASTELAND;
		case "devastated":
			return hasDevastation(c);
		case "enemy-ground":
			return enemiesWith(c, ["infantry", "artillery"]).length > 0;
		case "enemy-tank":
			return enemiesWith(c, ["tank"]).length > 0;
		case "enemy-aircraft":
			return enemiesWith(c, ["aircraft"]).length > 0;
		default:
			return false;
	}
}

function startWarCard(id) {
	var card = warCardById(id);
	if (!card || !warData) {
		return;
	}
	if (card.id === "copium" || card.id === "science") {
		if (window.confirm(card.name + ": " + card.help + ". Play it?")) {
			sendPlayWarCardAction({ card: card.id });
		}
		return;
	}
	if (card.id === "propaganda") {
		var enemy = chooseEnemyFaction("Propaganda: which faction's Morale goes down?");
		if (enemy !== null) {
			sendPlayWarCardAction(enemy ? { card: card.id, enemy: enemy } : { card: card.id });
		}
		return;
	}
	if (card.id === "industrialSabotage") {
		var target = chooseEnemyPlayer();
		if (target !== null) {
			sendPlayWarCardAction({ card: card.id, target: target });
		}
		return;
	}
	// the rest need a tile
	clearWarMode();
	warMode = "card";
	warCard = card;
	$("#war-hint").text(card.name + ": " + card.help + ". Click a highlighted tile.");
	markWarTiles();
}

/*
 * Which enemy faction? Returns the faction name, "" when only one is possible
 * (the server picks it), or null if cancelled.
 */
function chooseEnemyFaction(question) {
	var enemies = enemyFactions();
	if (enemies.length === 1) {
		return window.confirm(question.replace("which faction's", enemies[0].name + "'s").replace("?", ".") + " Play it?") ? "" : null;
	}
	var names = enemies.map(function (f) { return f.name; });
	var answer = window.prompt(question + " (" + names.join(" or ") + ")", names[0]);
	return answer && names.indexOf(answer) >= 0 ? answer : null;
}

/* Who to steal from: returns a player id, or null if cancelled. */
function chooseEnemyPlayer() {
	var candidates = [];
	enemyFactions().forEach(function (f) {
		f.players.forEach(function (id) {
			if (playersById[id]) {
				candidates.push(playersById[id]);
			}
		});
	});
	if (candidates.length === 0) {
		return null;
	}
	if (candidates.length === 1) {
		return window.confirm("Steal 2 cards from " + candidates[0].name + "?") ? candidates[0].id : null;
	}
	var names = candidates.map(function (p) { return p.name; });
	var answer = window.prompt("Steal 2 cards from whom? (" + names.join(" or ") + ")", names[0]);
	for (var i = 0; i < candidates.length; i++) {
		if (candidates[i].name === answer) {
			return candidates[i].id;
		}
	}
	return null;
}

/* The chosen tile of the card being played: ask for what the card still needs. */
function warCardTileClicked(tile) {
	var c = tile.coordinates;
	var params = { card: warCard.id, tile: c };
	if (warCard.id === "mercenaries") {
		params.unit = window.confirm("Place a tank? OK = tank, Cancel = aircraft.") ? "tank" : "aircraft";
	} else if (warCard.id === "desertion") {
		params.unit = window.confirm("Remove an infantry? OK = infantry, Cancel = artillery.") ? "infantry" : "artillery";
		var who = enemiesWith(c, [params.unit]);
		if (who.length > 1) {
			var answer = window.prompt("Which faction? (" + who.join(" or ") + ")", who[0]);
			if (!answer || who.indexOf(answer) < 0) {
				return;
			}
			params.enemy = answer;
		}
	} else if (warCard.id === "tankBuster" || warCard.id === "ackAckGuns") {
		var types = warCard.id === "tankBuster" ? ["tank"] : ["aircraft"];
		var owners = enemiesWith(c, types);
		if (owners.length > 1) {
			var pick = window.prompt("Which faction? (" + owners.join(" or ") + ")", owners[0]);
			if (!pick || owners.indexOf(pick) < 0) {
				return;
			}
			params.enemy = pick;
		}
	}
	sendPlayWarCardAction(params);
	clearWarMode();
}

$(document).on("click", ".war-card-play", function () {
	startWarCard($(this).attr("data-card"));
});


//////////////////////////////////////////
// Cursed Catan: casualties and giving cards
//////////////////////////////////////////

var casualtyData = null;

/*
 * A fight is waiting for you to choose which of your units are lost. The
 * dialog stays up (keeping what you typed) while the state refreshes.
 */
function enterCasualtyChoice(data) {
	if (casualtyData && JSON.stringify(casualtyData) === JSON.stringify(data)
		&& $("#casualty-modal").hasClass("in")) {
		return;
	}
	casualtyData = data;
	$("#casualty-message").text(data.message);
	$("#casualty-required").text(data.required);
	var rows = $("#casualty-rows").empty();
	for (var type in data.options) {
		if (data.options.hasOwnProperty(type)) {
			var have = data.options[type];
			var row = $("<div style='margin:3px 0;'></div>");
			row.append($("<span style='display:inline-block; width:150px;'></span>").text(type + " (" + have + ")"));
			row.append($("<input type='number' min='0' class='casualty-input' style='width:60px;'>")
				.attr("data-unit", type).attr("max", Math.min(have, data.required)).val(0));
			rows.append(row);
		}
	}
	$(".auto-casualties-toggle").prop("checked", !!lastHandData.autoCasualties);
	updateCasualtyTotal();
	$("#casualty-modal").modal("show");
}

function casualtyLosses() {
	var losses = {};
	$("#casualty-rows .casualty-input").each(function () {
		var n = parseInt($(this).val(), 10) || 0;
		if (n > 0) {
			losses[$(this).attr("data-unit")] = n;
		}
	});
	return losses;
}

function updateCasualtyTotal() {
	var total = 0;
	var valid = true;
	$("#casualty-rows .casualty-input").each(function () {
		var n = parseInt($(this).val(), 10) || 0;
		if (n < 0 || n > parseInt($(this).attr("max"), 10)) {
			valid = false;
		}
		total += n;
	});
	$("#casualty-total").text(total);
	$("#casualty-confirm-btn").prop("disabled", !(valid && casualtyData && total === casualtyData.required));
}

$(document).on("input change", ".casualty-input", updateCasualtyTotal);

$(document).on("click", "#casualty-confirm-btn", function () {
	sendChooseCasualtiesAction(casualtyLosses());
	casualtyData = null;
	$("#casualty-modal").modal("hide");
});

$(document).on("click", "#casualty-auto-btn", function () {
	sendChooseCasualtiesAction(null);
	casualtyData = null;
	$("#casualty-modal").modal("hide");
});

$(document).on("change", ".auto-casualties-toggle", function () {
	var on = $(this).is(":checked");
	$(".auto-casualties-toggle").prop("checked", on);
	sendSetAutoCasualtiesAction(on);
});

/* The players of my faction other than me who are still in the war. */
function teammates() {
	var mine = myFactionData();
	var list = [];
	for (var i = 0; i < mine.players.length; i++) {
		var p = playersById[mine.players[i]];
		if (p && p.id !== playerId && !p.eliminated) {
			list.push(p);
		}
	}
	return list;
}

function buildTeamSection() {
	var section = $("<div id='team-section' style='margin-top:6px;'></div>");
	if (teammates().length > 0) {
		section.append($("<button type='button' class='btn btn-default btn-xs' id='gift-btn'></button>")
			.text("Give cards to a teammate"));
	}
	section.append($("<div></div>").append($("<label style='font-weight:normal; font-size:12px;'></label>")
		.append($("<input type='checkbox' class='auto-casualties-toggle'>").prop("checked", !!lastHandData.autoCasualties))
		.append(document.createTextNode(" Pick my casualties for me"))));
	return section;
}

var GIFT_RESOURCES = ["brick", "wood", "ore", "wheat", "sheep", "concrete", "uranium"];

function openGiftDialog() {
	var select = $("#gift-to").empty();
	var mates = teammates();
	for (var i = 0; i < mates.length; i++) {
		select.append($("<option></option>").val(mates[i].id).text(mates[i].name));
	}
	var rows = $("#gift-rows").empty();
	var res = lastHandData.resources || {};
	for (var r = 0; r < GIFT_RESOURCES.length; r++) {
		var have = Math.floor(res[GIFT_RESOURCES[r]] || 0);
		if (have > 0) {
			rows.append(giftRow("gift-resource", GIFT_RESOURCES[r], GIFT_RESOURCES[r] + " (" + have + ")", have));
		}
	}
	var cards = lastHandData.devCards || {};
	for (var name in cards) {
		if (cards.hasOwnProperty(name) && cards[name] > 0) {
			rows.append(giftRow("gift-card", name, name + " (" + cards[name] + ")", cards[name]));
		}
	}
	updateGiftButton();
	$("#gift-modal").modal("show");
}

function giftRow(cls, key, label, max) {
	var row = $("<div style='margin:3px 0;'></div>");
	row.append($("<span style='display:inline-block; width:200px;'></span>").text(label));
	row.append($("<input type='number' min='0' style='width:60px;'>").addClass(cls).attr("data-key", key).attr("max", max).val(0));
	return row;
}

function giftContents() {
	var out = { resources: {}, devCards: {}, total: 0, valid: true };
	$("#gift-rows input").each(function () {
		var n = parseInt($(this).val(), 10) || 0;
		if (n < 0 || n > parseInt($(this).attr("max"), 10)) {
			out.valid = false;
		}
		if (n > 0) {
			($(this).hasClass("gift-resource") ? out.resources : out.devCards)[$(this).attr("data-key")] = n;
			out.total += n;
		}
	});
	return out;
}

function updateGiftButton() {
	var c = giftContents();
	$("#gift-confirm-btn").prop("disabled", !(c.valid && c.total > 0 && $("#gift-to").val() !== null));
}

$(document).on("click", "#gift-btn", openGiftDialog);
$(document).on("input change", "#gift-rows input, #gift-to", updateGiftButton);
$(document).on("click", "#gift-confirm-btn", function () {
	var c = giftContents();
	if (!c.valid || c.total === 0) {
		return;
	}
	sendGiveCardsAction(parseInt($("#gift-to").val(), 10), c.resources, c.devCards);
	$("#gift-modal").modal("hide");
});


//////////////////////////////////////////
// Fitting the board on the screen
//////////////////////////////////////////

var viewAdjusted = false;   // true once the player pans or zooms themselves
var fittingBoard = false;
var FIT_MIN_SCALE = 36;
var FIT_MAX_SCALE = 150;

/* The part of the screen the board may use: above the hand bar, left of the side panel. */
function boardAvailableRect() {
	var pad = 8;
	var right = $(window).width();
	var side = $("#right-menu-container");
	if (side.length && side.is(":visible")) {
		right = side[0].getBoundingClientRect().left;
	}
	// keep clear of the war actions panel while it is open on the left
	var left = pad;
	var war = $("#war-actions");
	if (war.length && war.is(":visible")) {
		left = Math.max(left, war[0].getBoundingClientRect().right + pad);
	}
	var bottom = $(window).height();
	var bar = $(".navbar-fixed-bottom .panel").first();
	if (bar.length && bar.is(":visible")) {
		bottom = bar[0].getBoundingClientRect().top;
	}
	return { left: left, top: pad, right: right - pad, bottom: bottom - pad };
}

/* The rectangle (in screen pixels) that all the land tiles cover, and a tile's width. */
function landBounds() {
	var left = Infinity, top = Infinity, right = -Infinity, bottom = -Infinity, tileW = 0;
	for (var i = 0; i < board.tiles.length; i++) {
		var tile = board.tiles[i];
		if (!isLandTile(tile)) {
			continue;
		}
		var el = document.getElementById(tile.id + "-wrapper");
		if (!el) {
			continue;
		}
		var r = el.getBoundingClientRect();
		left = Math.min(left, r.left);
		top = Math.min(top, r.top);
		right = Math.max(right, r.right);
		bottom = Math.max(bottom, r.bottom);
		tileW = Math.max(tileW, r.width);
	}
	return { left: left, top: top, right: right, bottom: bottom, tileW: tileW };
}

/*
 * Scales and moves the board so that the whole island is visible in the free
 * part of the screen.
 */
function fitBoardToView() {
	if (typeof board === "undefined" || !board || board.tiles.length === 0) {
		return;
	}
	fittingBoard = true;
	try {
		var a = boardAvailableRect();
		var availW = a.right - a.left;
		var availH = a.bottom - a.top;
		if (availW < 100 || availH < 100) {
			return;
		}
		var bb = landBounds();
		if (!isFinite(bb.left)) {
			return;
		}
		var margin = 0.6 * bb.tileW;   // room for the ports around the island
		var ratio = Math.min(availW / (bb.right - bb.left + 2 * margin), availH / (bb.bottom - bb.top + 2 * margin));
		var scale = Math.max(FIT_MIN_SCALE, Math.min(FIT_MAX_SCALE, board.scaleFactor * ratio));
		board.scaleFactor = scale;
		boardScale = scale;
		board.draw();
		// now move it into the middle of the free space
		bb = landBounds();
		board.transX += (a.left + availW / 2) - (bb.left + bb.right) / 2;
		board.transY += (a.top + availH / 2) - (bb.top + bb.bottom) / 2;
		boardX = board.transX;
		boardY = board.transY;
		board.draw();
		if (typeof drawWarUnits === "function") {
			drawWarUnits();
		}
		if (typeof refreshWarActions === "function") {
			refreshWarActions();
		}
	} finally {
		fittingBoard = false;
	}
}

var fitTimer = null;

/* Fits soon, unless the player has set their own view. */
function scheduleFit() {
	// automatic fitting is for Cursed Catan; the other modes keep their view
	if (viewAdjusted || typeof gameSettings === "undefined" || !gameSettings || !gameSettings.isCursedCatan) {
		return;
	}
	clearTimeout(fitTimer);
	fitTimer = setTimeout(fitBoardToView, 60);
}

// The player's own panning and zooming wins over automatic fitting
(function () {
	var translate = Board.prototype.translate;
	Board.prototype.translate = function (dx, dy) {
		if (!fittingBoard && (dx || dy)) {
			viewAdjusted = true;
		}
		return translate.call(this, dx, dy);
	};
	var scale = Board.prototype.scale;
	Board.prototype.scale = function (delta) {
		if (!fittingBoard && delta) {
			viewAdjusted = true;
		}
		return scale.call(this, delta);
	};
})();

$(window).on("resize", scheduleFit);

$(document).on("click", "#fit-board-btn", function () {
	viewAdjusted = false;
	fitBoardToView();
});

// the hand bar grows and shrinks as cards come and go
if (typeof ResizeObserver !== "undefined") {
	var handBarWatcher = new ResizeObserver(scheduleFit);
	$(function () {
		var bar = $(".navbar-fixed-bottom .panel").first();
		if (bar.length) {
			handBarWatcher.observe(bar[0]);
		}
	});
}

$(document).on("click", "#cursed-cards-toggle", function () {
	var panel = $("#cursed-cards-panel").toggleClass("collapsed");
	$(this).html(panel.hasClass("collapsed") ? "&#9656;" : "&#9662;");
	scheduleFit();
});

$(document).on("click", "#war-actions-toggle", function () {
	var panel = $("#war-actions").toggleClass("collapsed");
	$(this).html(panel.hasClass("collapsed") ? "&#9656;" : "&#9662;");
	scheduleFit();
});
