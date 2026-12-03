<#assign content>

<div id="board-viewport" class="sea-color unselectable"></div>

<style>
    .dice-container {
        display: flex;
        justify-content: center;
        gap: 10px;
        margin-bottom: 10px;
        background: rgba(255, 255, 255, 0.8);
        padding: 10px;
        border-radius: 8px;
        box-shadow: 0 2px 4px rgba(0,0,0,0.2);
    }
    .die {
        width: 40px;
        height: 40px;
        border-radius: 6px;
        display: flex;
        justify-content: center;
        align-items: center;
        font-weight: bold;
        font-size: 20px;
        border: 2px solid #333;
        box-shadow: inset 0 0 5px rgba(0,0,0,0.2);
    }
    .red-die { background-color: #d32f2f; color: white; }
    .white-die { background-color: #f5f5f5; color: black; }
    .event-die { 
        width: 60px; 
        font-size: 11px; 
        text-align: center; 
        line-height: 1.1;
        text-transform: uppercase;
        color: white;
    }
    .event-die.green { background-color: #388E3C; } /* Trade */
    .event-die.blue { background-color: #1976D2; } /* Politics */
    .event-die.yellow { background-color: #FBC02D; color: black; } /* Science */
    .event-die.ship { background-color: #212121; color: white; } /* Barbarian */
</style>

<div class="row above-board">
	<div class="col-xs-3">
        <!-- Dice Display -->
        <div id="dice-display" class="dice-container hidden">
            <div id="red-die-val" class="die red-die" title="Red Production Die">?</div>
            <div id="white-die-val" class="die white-die" title="White Production Die">?</div>
            <div id="event-die-val" class="die event-die" title="Event Die">?</div>
        </div>
        
        <!-- Barbarian Track (C&K) -->
        <div id="barbarian-track-container" class="hidden">
            <div class="track-title">Barbarian Invasion</div>
            <div class="track-steps">
                <!-- 7 steps: 0 (start) to 7 (attack) -->
                <div class="track-step step-0 active" id="track-step-0"></div>
                <div class="track-step step-1" id="track-step-1"></div>
                <div class="track-step step-2" id="track-step-2"></div>
                <div class="track-step step-3" id="track-step-3"></div>
                <div class="track-step step-4" id="track-step-4"></div>
                <div class="track-step step-5" id="track-step-5"></div>
                <div class="track-step step-6" id="track-step-6"></div>
                <div class="track-step step-7 attack-zone" id="track-step-7" title="Attack!"></div>
            </div>
            <div id="barbarian-ship-token" class="ship-token">
                <img src="images/icon-barbarian-ship.svg" width="30" height="30">
            </div>
        </div>

		<div id="turn-display-container"></div>

		<input type="button" class="btn btn-primary" id="end-turn-btn" value="End Turn"><br>
				<button type="button" class="btn btn-default btn-sm" id="fit-board-btn" title="Fit the whole board on screen (it also fits itself until you pan or zoom)" style="margin:4px 0 0 15px;">Fit board</button>
		<div id="chat-container">
		    <div id="chat"></div>
			<div id="chatControls">
	        	<input id="message" placeholder="Type your message">
	    	</div>
		</div>
	</div>
	<div class="col-xs-6"></div>
	<div class="col-xs-3" id="right-menu-container">
		<ul class="nav nav-pills nav-stacked col-xs-3" id="right-tab-tabs" role="tablist">
	    	<li role="presentation" id="players-tab-toggle" class="active right-tab"><a href="#players-tab" aria-controls="players-tab" role="tab" data-toggle="tab">Players</a></li>
	    	<li role="presentation" id="build-tab-toggle" class="right-tab"><a href="#build-tab" aria-controls="build-tab" role="tab" data-toggle="tab">Build</a></li>
	    	<li role="presentation" id="trade-tab-toggle" class="right-tab"><a href="#trade-tab" aria-controls="trade-tab" role="tab" data-toggle="tab">Trade</a></li>
	    	<li role="presentation" id="extras-tab-toggle" class="right-tab"><a href="#extras-tab" aria-controls="extras-tab" role="tab" data-toggle="tab">Extras</a></li>
		</ul>
		<div class="tab-content right-tab-content col-xs-9">
		    <div role="tabpanel" class="tab-pane active right-tab-pane" id="players-tab">
		    	 <ul class="nav nav-tabs right-inner-tabs" role="tablist" id="player-tabs"></ul>
				 <div class="tab-content" id="player-tabs-content"></div>
		    </div>
		    <div role="tabpanel" class="tab-pane right-tab-pane" id="build-tab">
		    	<ul class="list-group">
			    	<li class="list-group-item">
		    			<input type="button" class="btn btn-default build-btn" id="settlement-build-btn" value="Build Settlement">
				    	<br>
				    	<span>1</span>
				    	<div class="circle build-circle brick-color">
							<img src="images/icon-brick.svg" alt="Brick">
						</div>
						<br>
						<span>1</span>
				    	<div class="circle build-circle wood-color">
							<img src="images/icon-wood.svg" alt="Wood">
						</div>
						<br>
						<span>1</span>
				    	<div class="circle build-circle wheat-color">
							<img src="images/icon-wheat.svg" alt="Wheat">
						</div>
						<br>
						<span>1</span>
				    	<div class="circle build-circle sheep-color">
							<img src="images/icon-sheep.svg" alt="Sheep">
						</div>
			    	</li>
		    		<li class="list-group-item">
		    			<input type="button" class="btn btn-default build-btn" id="city-build-btn" value="Build City">
			    		<div class="row">
				    		<span class="build-circle-list-number">3</span>
				    		<div class="circle build-circle ore-color build-circle-list">
								<img src="images/icon-ore.svg" alt="Ore">
							</div>
				    		<div class="circle build-circle ore-color build-circle-list">
								<img src="images/icon-ore.svg" alt="Ore">
							</div>
							<div class="circle build-circle ore-color build-circle-list">
								<img src="images/icon-ore.svg" alt="Ore">
							</div>
						</div>
						<div class="row">
							<span class="build-circle-list-number">2</span>
							<div class="circle build-circle wheat-color build-circle-list">
								<img src="images/icon-wheat.svg" alt="Wheat">
							</div>
							<div class="circle build-circle wheat-color build-circle-list">
								<img src="images/icon-wheat.svg" alt="Wheat">
							</div>
						</div>
		    		</li>
		    		<li class="list-group-item">
				    	<input type="button" class="btn btn-default build-btn" id="road-build-btn" value="Build Road">
				    	</br>
				    	<span>1</span>
				    	<div class="circle build-circle brick-color">
							<img src="images/icon-brick.svg" alt="Brick">
						</div>
						</br>
						<span>1</span>
				    	<div class="circle build-circle wood-color">
							<img src="images/icon-wood.svg" alt="Wood">
						</div>
		    		</li>
		    		<li class="list-group-item">
				    	<input type="button" id="buy-dev-card-modal-open" class="btn btn-default build-btn" value="Buy Development Card" data-toggle="modal" data-target="#buy-dev-card-modal">
				    	</br>
				    	<span>1</span>
				    	<div class="circle build-circle ore-color">
							<img src="images/icon-ore.svg" alt="Ore">
						</div>
						</br>
						<span>1</span>
				    	<div class="circle build-circle wheat-color">
							<img src="images/icon-wheat.svg" alt="Wheat">
						</div>
						</br>
						<span>1</span>
				    	<div class="circle build-circle sheep-color">
							<img src="images/icon-sheep.svg" alt="Sheep">
						</div>
		    		</li>
		    		<!-- C&K Build Options (hidden by default, shown via JS) -->
		    		<li class="list-group-item cursed-build-option hidden">
				    	<input type="button" class="btn btn-default build-btn" id="rebuild-btn" value="Rebuild / Repair" title="Rebuild a ruined building or repair a damaged one. Settlement: 1 brick + 1 wood. City: 1 brick + 1 ore or 1 concrete. Factory: 2 brick or 2 concrete. Capitol: 2 brick + 1 ore + 1 concrete.">
		    		</li>
		    		<li class="list-group-item cursed-build-option hidden">
				    	<input type="button" class="btn btn-default build-btn" id="factory-build-btn" value="Build Factory" title="Upgrade one of your settlements. 1 VP. Up to 2.">
				    	<br>
				    	<span>1</span>
				    	<div class="circle build-circle coal-color">
							<img src="images/icon-coal.svg" alt="Coal">
						</div>
				    	<span>1</span>
				    	<div class="circle build-circle ore-color">
							<img src="images/icon-ore.svg" alt="Ore">
						</div>
				    	<span>2</span>
				    	<div class="circle build-circle concrete-color">
							<img src="images/icon-concrete.svg" alt="Concrete">
						</div>
		    		</li>
		    		<li class="list-group-item cursed-build-option hidden">
				    	<input type="button" class="btn btn-default build-btn" id="capitol-build-btn" value="Build Capitol" title="Upgrade one of your cities. 3 VP. Only 1.">
				    	<br>
				    	<span>2</span>
				    	<div class="circle build-circle wheat-color">
							<img src="images/icon-wheat.svg" alt="Wheat">
						</div>
				    	<span>1</span>
				    	<div class="circle build-circle sheep-color">
							<img src="images/icon-sheep.svg" alt="Sheep">
						</div>
				    	<span>2</span>
				    	<div class="circle build-circle concrete-color">
							<img src="images/icon-concrete.svg" alt="Concrete">
						</div>
		    		</li>
		    		<li class="list-group-item cursed-build-option hidden">
				    	<input type="button" class="btn btn-default build-btn" id="fortress-build-btn" value="Build Fortress" title="On a tile next to your buildings. 0 VP. Up to 4.">
				    	<br>
				    	<span>2</span>
				    	<div class="circle build-circle brick-color">
							<img src="images/icon-brick.svg" alt="Brick">
						</div>
				    	<span>1</span>
				    	<div class="circle build-circle concrete-color">
							<img src="images/icon-concrete.svg" alt="Concrete">
						</div>
		    		</li>
		    		<li class="list-group-item cursed-build-option hidden">
				    	<input type="button" class="btn btn-default build-btn" id="testsite-build-btn" value="Build Test Site" title="On a 2, a 12 or a desert next to your buildings. 0 VP. Only 1.">
				    	<br>
				    	<span>1</span>
				    	<div class="circle build-circle uranium-color">
							<img src="images/icon-uranium.svg" alt="Uranium">
						</div>
				    	<span>2</span>
				    	<div class="circle build-circle concrete-color">
							<img src="images/icon-concrete.svg" alt="Concrete">
						</div>
		    		</li>
		    		<li class="list-group-item ck-build-option hidden">
				    	<input type="button" class="btn btn-default build-btn" id="place-knight-btn" value="Place Knight">
				    	<br>
				    	<span>1</span>
				    	<div class="circle build-circle ore-color">
							<img src="images/icon-ore.svg" alt="Ore">
						</div>
						<span>1</span>
				    	<div class="circle build-circle sheep-color">
							<img src="images/icon-sheep.svg" alt="Sheep">
						</div>
		    		</li>
		    		<li class="list-group-item ck-build-option hidden">
				    	<input type="button" class="btn btn-default build-btn" id="city-wall-build-btn" value="Build City Wall">
				    	<br>
				    	<span>2</span>
				    	<div class="circle build-circle brick-color">
							<img src="images/icon-brick.svg" alt="Brick">
						</div>
		    		</li>
<li class="list-group-item ck-build-option hidden">
				    	<input type="button" class="btn btn-default build-btn" id="activate-knight-btn" value="Activate Knight">
				    	<br>
				    	<span>1</span>
				    	<div class="circle build-circle wheat-color">
							<img src="images/icon-wheat.svg" alt="Wheat">
						</div>
		    		</li>
		    		<li class="list-group-item ck-build-option hidden">
				    	<input type="button" class="btn btn-default build-btn" id="promote-knight-btn" value="Promote Knight" title="Basic to Strong: 1 sheep + 1 ore. Strong to Mighty: 2 sheep + 2 ore, and needs Politics level 3.">
				    	<br>
				    	<span>1</span>
				    	<div class="circle build-circle ore-color">
							<img src="images/icon-ore.svg" alt="Ore">
						</div>
						<span>1</span>
				    	<div class="circle build-circle sheep-color">
							<img src="images/icon-sheep.svg" alt="Sheep">
						</div>
		    		</li>
<li class="list-group-item ck-build-option hidden">
				    	<input type="button" class="btn btn-default build-btn" id="move-knight-btn" value="Move / Displace Knight" title="Move an active knight along your roads, or displace a weaker opponent knight. Free.">
		    		</li>

		    		<li class="list-group-item ck-build-option hidden">
				    	<h5 style="margin-bottom:5px"><strong>City Improvements</strong></h5>
				    	<input type="button" class="btn btn-info btn-xs ck-improve-btn" id="improve-trade-btn" value="Trade" onclick="sendImproveCityTrackAction('TRADE')">
				    	<input type="button" class="btn btn-warning btn-xs ck-improve-btn" id="improve-politics-btn" value="Politics" onclick="sendImproveCityTrackAction('POLITICS')">
				    	<input type="button" class="btn btn-success btn-xs ck-improve-btn" id="improve-science-btn" value="Science" onclick="sendImproveCityTrackAction('SCIENCE')">
		    		</li>
		    	</ul>
		    </div>
		    <div role="tabpanel" class="tab-pane right-tab-pane" id="trade-tab">
			    <ul class="nav nav-tabs right-inner-tabs" role="tablist">
					<li role="presentation" class="active" id="interplayer-trade-tab-toggle">
						<a href="#player-trade-tab" aria-controls="home" role="tab" data-toggle="tab">Interplayer</a>
					</li>
					<li role="presentation" id="bank-trade-tab-toggle">
						<a href="#bank-trade-tab" aria-controls="profile" role="tab" data-toggle="tab">Bank</a>
					</li>
					<li role="presentation" id="commodity-trade-tab-toggle" style="display:none;">
						<a href="#commodity-trade-tab" aria-controls="commodities" role="tab" data-toggle="tab">Commodities</a>
					</li>
				</ul>
		    	<div class="tab-content">
		    		<div role="tabpanel" class="tab-pane active" id="player-trade-tab">
		    			<div class="row trade-row">
		    				<div class="col-xs-4 text-right">
		    					<div class="circle trade-circle brick-color">
									<img src="images/icon-brick.svg" alt="Brick">
								</div>
		    				</div>
		    				<div class="col-xs-5 text-center" data-toggle="tooltip" data-placement="left" title="Enter a negative value to give. Enter a positive value to receive." data-trigger="hover">
		    					<input type="number" class="form-control interplayer-trade-input" res="brick">
		    				</div>
		    				<div class="col-xs-3 text-left">
		    					<h5> </h5>
		    				</div>
		    			</div>
		    			<div class="row trade-row">
		    				<div class="col-xs-4 text-right">
		    					<div class="circle trade-circle wood-color">
									<img src="images/icon-wood.svg" alt="Wood">
								</div>
		    				</div>
		    				<div class="col-xs-5 text-center" data-toggle="tooltip" data-placement="left" title="Enter a negative value to give. Enter a positive value to receive." data-trigger="hover">
		    					<input type="number" class="form-control interplayer-trade-input" res="wood">
		    				</div>
		    				<div class="col-xs-3 text-left">
		    					<h5> </h5>
		    				</div>
		    			</div>
		    			<div class="row trade-row text">
		    				<div class="col-xs-4 text-right">
		    					<div class="circle trade-circle ore-color">
									<img src="images/icon-ore.svg" alt="Ore">
								</div>
		    				</div>
		    				<div class="col-xs-5 text-center" data-toggle="tooltip" data-placement="left" title="Enter a negative value to give. Enter a positive value to receive." data-trigger="hover">
		    					<input type="number" class="form-control interplayer-trade-input" res="ore">
		    				</div>
		    				<div class="col-xs-3 text-left">
		    					<h5> </h5>
		    				</div>
		    			</div>
		    			<div class="row trade-row">
		    				<div class="col-xs-4 text-right">
		    					<div class="circle trade-circle wheat-color">
									<img src="images/icon-wheat.svg" alt="Wheat">
								</div>
		    				</div>
		    				<div class="col-xs-5 text-center" data-toggle="tooltip" data-placement="left" title="Enter a negative value to give. Enter a positive value to receive." data-trigger="hover">
		    					<input type="number" class="form-control interplayer-trade-input" res="wheat">
		    				</div>
		    				<div class="col-xs-3 text-left">
		    					<h5> </h5>
		    				</div>
		    			</div>
		    			<div class="row trade-row">
		    				<div class="col-xs-4 text-right">
		    					<div class="circle trade-circle sheep-color">
									<img src="images/icon-sheep.svg" alt="Sheep">
								</div>
		    				</div>
		    				<div class="col-xs-5 text-center" data-toggle="tooltip" data-placement="left" title="Enter a negative value to give. Enter a positive value to receive." data-trigger="hover">
		    					<input type="number" class="form-control interplayer-trade-input" res="sheep">
		    				</div>
		    				<div class="col-xs-3 text-left">
		    					<h5> </h5>
		    				</div>
		    			</div>
		    			<div class="row trade-row cursed-trade-option hidden">
		    				<div class="col-xs-4 text-right">
		    					<div class="circle trade-circle coal-color">
									<img src="images/icon-coal.svg" alt="Coal">
								</div>
		    				</div>
		    				<div class="col-xs-5 text-center" data-toggle="tooltip" data-placement="left" title="Enter a negative value to give. Enter a positive value to receive." data-trigger="hover">
		    					<input type="number" class="form-control interplayer-trade-input" res="coal">
		    				</div>
		    				<div class="col-xs-3 text-left">
		    					<h5> </h5>
		    				</div>
		    			</div>
		    			<div class="row trade-row cursed-trade-option hidden">
		    				<div class="col-xs-4 text-right">
		    					<div class="circle trade-circle concrete-color">
									<img src="images/icon-concrete.svg" alt="Concrete">
								</div>
		    				</div>
		    				<div class="col-xs-5 text-center" data-toggle="tooltip" data-placement="left" title="Enter a negative value to give. Enter a positive value to receive." data-trigger="hover">
		    					<input type="number" class="form-control interplayer-trade-input" res="concrete">
		    				</div>
		    				<div class="col-xs-3 text-left">
		    					<h5> </h5>
		    				</div>
		    			</div>
		    			<div class="row trade-row uranium-trade-option hidden">
		    				<div class="col-xs-4 text-right">
		    					<div class="circle trade-circle uranium-color">
									<img src="images/icon-uranium.svg" alt="Uranium">
								</div>
		    				</div>
		    				<div class="col-xs-5 text-center" data-toggle="tooltip" data-placement="left" title="Enter a negative value to give. Enter a positive value to receive." data-trigger="hover">
		    					<input type="number" class="form-control interplayer-trade-input" res="uranium">
		    				</div>
		    				<div class="col-xs-3 text-left">
		    					<h5> </h5>
		    				</div>
		    			</div>
		    			<div class="row trade-row">
		    				<div class="col-xs-12 text-center">
		    					<input type="button" id="propose-interplayer-trade-btn" class="btn btn-primary" value="Propose Trade" disabled="disabled">
		    				</div>
		    			</div>
		    			<div class="panel panel-default interplayer-trade-panel" id="to-give-panel">
		    				<div class="panel-heading">
		    					<h5 class='panel-title-small'>Resources to Give</h5>
		    				</div>
		    				<div class="panel-body" id="to-give-container">
		    					<p class="to-give-list-item hidden" res="brick"><strong class="trade-number"></strong><span class="inline-trade-icon circle brick-color"><img src="images/icon-brick.svg" alt="Brick"></span></p>
		    					<p class="to-give-list-item hidden" res="wood"><strong class="trade-number"></strong><span class="inline-trade-icon circle wood-color"><img src="images/icon-wood.svg" alt="Wood"></span></p>
		    					<p class="to-give-list-item hidden" res="ore"><strong class="trade-number"></strong><span class="inline-trade-icon circle ore-color"><img src="images/icon-ore.svg" alt="Ore"></span></p>
		    					<p class="to-give-list-item hidden" res="wheat"><strong class="trade-number"></strong><span class="inline-trade-icon circle wheat-color"><img src="images/icon-wheat.svg" alt="Wheat"></span></p>
		    					<p class="to-give-list-item hidden" res="sheep"><strong class="trade-number"></strong><span class="inline-trade-icon circle sheep-color"><img src="images/icon-sheep.svg" alt="Sheep"></span></p>
		    					<p class="to-give-list-item hidden" res="coal"><strong class="trade-number"></strong><span class="inline-trade-icon circle coal-color"><img src="images/icon-coal.svg" alt="Coal"></span></p>
		    					<p class="to-give-list-item hidden" res="concrete"><strong class="trade-number"></strong><span class="inline-trade-icon circle concrete-color"><img src="images/icon-concrete.svg" alt="Concrete"></span></p>
		    					<p class="to-give-list-item hidden" res="uranium"><strong class="trade-number"></strong><span class="inline-trade-icon circle uranium-color"><img src="images/icon-uranium.svg" alt="Uranium"></span></p>
		    				</div>
		    			</div>
		    			<div class="panel panel-default interplayer-trade-panel" id="to-get-panel">
		    				<div class="panel-heading">
		    					<h5 class='panel-title-small'>Resources to Receive</h5>
		    				</div>
		    				<div class="panel-body" id="to-get-container">
		    					<p class="to-get-list-item hidden" res="brick"><strong class="trade-number"></strong><span class="inline-trade-icon circle brick-color"><img src="images/icon-brick.svg" alt="Brick"></span></p>
		    					<p class="to-get-list-item hidden" res="wood"><strong class="trade-number"></strong><span class="inline-trade-icon circle wood-color"><img src="images/icon-wood.svg" alt="Wood"></span></p>
		    					<p class="to-get-list-item hidden" res="ore"><strong class="trade-number"></strong><span class="inline-trade-icon circle ore-color"><img src="images/icon-ore.svg" alt="Ore"></span></p>
		    					<p class="to-get-list-item hidden" res="wheat"><strong class="trade-number"></strong><span class="inline-trade-icon circle wheat-color"><img src="images/icon-wheat.svg" alt="Wheat"></span></p>
		    					<p class="to-get-list-item hidden" res="sheep"><strong class="trade-number"></strong><span class="inline-trade-icon circle sheep-color"><img src="images/icon-sheep.svg" alt="Sheep"></span></p>
		    					<p class="to-get-list-item hidden" res="coal"><strong class="trade-number"></strong><span class="inline-trade-icon circle coal-color"><img src="images/icon-coal.svg" alt="Coal"></span></p>
		    					<p class="to-get-list-item hidden" res="concrete"><strong class="trade-number"></strong><span class="inline-trade-icon circle concrete-color"><img src="images/icon-concrete.svg" alt="Concrete"></span></p>
		    					<p class="to-get-list-item hidden" res="uranium"><strong class="trade-number"></strong><span class="inline-trade-icon circle uranium-color"><img src="images/icon-uranium.svg" alt="Uranium"></span></p>
		    				</div>
		    			</div>
		    		</div>
				    <div role="tabpanel" class="tab-pane text-center" id="bank-trade-tab">
				    	<h5>Choose a resource to give</h5>
				    	<div class="bank-to-give-container">
				    		<div class="circle to-give-circle-container" res="brick">
					    		<div class="circle trade-circle brick-color pointer">
									<img src="images/icon-brick.svg" alt="Brick">
								</div>
							</div>
							<p class="trade-rate-container"><strong id="brick-trade-rate">1</strong> : <strong>1</strong></p>
				    	</div>
				    	<div class="bank-to-give-container">
				    		<div class="circle to-give-circle-container" res="wood">
					    		<div class="circle trade-circle wood-color pointer">
									<img src="images/icon-wood.svg" alt="Wood">
								</div>
							</div>
							<p class="trade-rate-container"><strong id="wood-trade-rate">1</strong> : <strong>1</strong></p>
				    	</div>
				    	<div class="bank-to-give-container last-to-give-get-container">
				    		<div class="circle to-give-circle-container" res="ore">
					    		<div class="circle trade-circle ore-color pointer">
									<img src="images/icon-ore.svg" alt="Ore">
								</div>
							</div>
							<p class="trade-rate-container"><strong id="ore-trade-rate">1</strong> : <strong>1</strong></p>
				    	</div>
				    	<br>
				    	<div class="bank-to-give-container">
				    		<div class="circle to-give-circle-container" res="wheat">
					    		<div class="circle trade-circle wheat-color pointer">
									<img src="images/icon-wheat.svg" alt="Wheat">
								</div>
							</div>
							<p class="trade-rate-container"><strong id="wheat-trade-rate">1</strong> : <strong>1</strong></p>
				    	</div>
				    	<div class="bank-to-give-container last-to-give-get-container">
				    		<div class="circle to-give-circle-container" res="sheep">
					    		<div class="circle trade-circle sheep-color pointer">
									<img src="images/icon-sheep.svg" alt="Sheep">
								</div>
							</div>
							<p class="trade-rate-container"><strong id="sheep-trade-rate">1</strong> : <strong>1</strong></p>
				    	</div>
				    	<br class="cursed-trade-option hidden">
				    	<div class="bank-to-give-container cursed-trade-option hidden">
				    		<div class="circle to-give-circle-container" res="coal">
					    		<div class="circle trade-circle coal-color pointer">
									<img src="images/icon-coal.svg" alt="Coal">
								</div>
							</div>
							<p class="trade-rate-container"><strong id="coal-trade-rate">1</strong> : <strong>1</strong></p>
				    	</div>
				    	<div class="bank-to-give-container cursed-trade-option hidden">
				    		<div class="circle to-give-circle-container" res="concrete">
					    		<div class="circle trade-circle concrete-color pointer">
									<img src="images/icon-concrete.svg" alt="Concrete">
								</div>
							</div>
							<p class="trade-rate-container"><strong id="concrete-trade-rate">1</strong> : <strong>1</strong></p>
				    	</div>
				    	<div class="bank-to-give-container cursed-trade-option hidden">
				    		<div class="circle to-give-circle-container" res="uranium">
					    		<div class="circle trade-circle uranium-color pointer">
									<img src="images/icon-uranium.svg" alt="Uranium">
								</div>
							</div>
							<p class="trade-rate-container"><strong id="uranium-trade-rate">1</strong> : <strong>1</strong></p>
				    	</div>
				    	<h5>Choose a resource to receive</h5>
				    	<div class="bank-to-get-container">
				    		<div class="circle to-get-circle-container" res="brick">
					    		<div class="circle trade-circle brick-color pointer">
									<img src="images/icon-brick.svg" alt="Brick">
								</div>
							</div>
				    	</div>
				    	<div class="bank-to-get-container">
				    		<div class="circle to-get-circle-container" res="wood">
					    		<div class="circle trade-circle wood-color pointer">
									<img src="images/icon-wood.svg" alt="Wood">
								</div>
							</div>
				    	</div>
				    	<div class="bank-to-get-container last-to-give-get-container">
				    		<div class="circle to-get-circle-container" res="ore">
					    		<div class="circle trade-circle ore-color pointer">
									<img src="images/icon-ore.svg" alt="Ore">
								</div>
							</div>
				    	</div>
				    	<br>
				    	<div class="bank-to-get-container">
				    		<div class="circle to-get-circle-container" res="wheat">
					    		<div class="circle trade-circle wheat-color pointer">
									<img src="images/icon-wheat.svg" alt="Wheat">
								</div>
							</div>
				    	</div>
				    	<div class="bank-to-get-container last-to-give-get-container">
				    		<div class="circle to-get-circle-container" res="sheep">
					    		<div class="circle trade-circle sheep-color pointer">
									<img src="images/icon-sheep.svg" alt="Sheep">
								</div>
							</div>
				    	</div>
				    	<br class="cursed-trade-option hidden">
				    	<div class="bank-to-get-container cursed-trade-option hidden">
				    		<div class="circle to-get-circle-container" res="coal">
					    		<div class="circle trade-circle coal-color pointer">
									<img src="images/icon-coal.svg" alt="Coal">
								</div>
							</div>
				    	</div>
				    	<div class="bank-to-get-container cursed-trade-option hidden">
				    		<div class="circle to-get-circle-container" res="concrete">
					    		<div class="circle trade-circle concrete-color pointer">
									<img src="images/icon-concrete.svg" alt="Concrete">
								</div>
							</div>
				    	</div>
				    	<div class="bank-to-get-container uranium-trade-option hidden">
				    		<div class="circle to-get-circle-container" res="uranium">
					    		<div class="circle trade-circle uranium-color pointer">
									<img src="images/icon-uranium.svg" alt="Uranium">
								</div>
							</div>
				    	</div>
				    	<br/>
				    	<label id="bank-give-amount-label">Amount to give:</label>
				    	<h5 id="bank-give-amount"> </h5>
				    	<div class="form-group text-center" id="bank-trade-amount-container">
							<label for="bank-trade-amount-input">Amount to receive:</label>
							<br>
							<input id="bank-trade-amount-input" class="form-control" type="number" min="0" value="1" step="1">
						</div>
		    			<div class="row trade-row">
		    				<div class="col-xs-12 text-center">
		    					<input type="button" class="btn btn-primary" value="Trade With Bank" id="bank-trade-btn">
		    				</div>
		    			</div>
		    		</div>
		    		<div role="tabpanel" class="tab-pane text-center" id="commodity-trade-tab">
		    			<h5>Trade Commodities at 2:1 (Trade Level 3)</h5>
		    			<p>Give 2 of a commodity, receive 1 resource:</p>
		    			<div class="row trade-row" style="margin-bottom:8px;">
		    				<div class="col-xs-4"><strong>Give</strong></div>
		    				<div class="col-xs-4"><strong>Get</strong></div>
		    				<div class="col-xs-4"></div>
		    			</div>
		    			<div class="row trade-row" style="margin-bottom:4px;">
		    				<div class="col-xs-4">2 <img src="images/icon-paper.svg" alt="Paper" style="width:20px;"> Paper</div>
		    				<div class="col-xs-4">1 <img src="images/icon-wood.svg" alt="Wood" style="width:20px;"> Wood</div>
		    				<div class="col-xs-4"><input type="button" class="btn btn-sm btn-primary commodity-trade-btn" data-give="paper" data-get="wood" value="Trade"></div>
		    			</div>
		    			<div class="row trade-row" style="margin-bottom:4px;">
		    				<div class="col-xs-4">2 <img src="images/icon-cloth.svg" alt="Cloth" style="width:20px;"> Cloth</div>
		    				<div class="col-xs-4">1 <img src="images/icon-sheep.svg" alt="Sheep" style="width:20px;"> Sheep</div>
		    				<div class="col-xs-4"><input type="button" class="btn btn-sm btn-primary commodity-trade-btn" data-give="cloth" data-get="sheep" value="Trade"></div>
		    			</div>
		    			<div class="row trade-row" style="margin-bottom:4px;">
		    				<div class="col-xs-4">2 <img src="images/icon-coin.svg" alt="Coin" style="width:20px;"> Coin</div>
		    				<div class="col-xs-4">1 <img src="images/icon-ore.svg" alt="Ore" style="width:20px;"> Ore</div>
		    				<div class="col-xs-4"><input type="button" class="btn btn-sm btn-primary commodity-trade-btn" data-give="coin" data-get="ore" value="Trade"></div>
		    			</div>
		    		</div>
		    	</div>
		    </div>
		    <div role="tabpanel" class="tab-pane right-tab-pane container" id="extras-tab">
		    	<h4><u>Game Settings</u></h4>
		    	<div id="game-settings-container"></div>
		    	<button id="mute-btn" type="button" class="btn btn-default" data-toggle="button" aria-pressed="false" autocomplete="off">Mute</button>
		    	<h4><u>Statistics</u></h4>
		    	<div id="game-stats-container"></div>
		    	<input type="button" id="show-stats-btn" class="btn btn-default" value="Roll Distribution" data-toggle="modal" data-target="#stats-modal">
				<h4><u>Message History</u></h4>
				<input type="button" id="message-history-btn" class="btn btn-default" value="Message History" data-toggle="modal" data-target="#message-history-modal">
				<br>
				<a href="http://www.catan.com/service/game-rules" target="_blank"><h4>Official Game Rules</h4></a>
				<input type="button" id="exit-game-toggle-btn" class="btn btn-danger" value="Leave Game" data-toggle="modal" data-target="#exit-game-modal">
		    </div>
	    </div>
  	</div>
</div>

<div class="navbar navbar-fixed-bottom above-board">
	<div class="col-xs-3"></div>
	<div class="col-xs-6 text-center">
		<div id="message-container" class="text-center"></div>
		<div class="panel panel-default col-xs-12">
			<ul class="nav navbar-nav navbar-left" id="hand-resources">
				<li class="navbar-btn">
					<div class="circle card-circle brick-color" data-toggle="tooltip" data-placement="top" title="Brick">
						<img src="images/icon-brick.svg" alt="Brick">
					</div>
					<div class="card-number" id="brick-number">0</div>
				</li>
				<li class="navbar-btn">
					<div class="circle card-circle wood-color" data-toggle="tooltip" data-placement="top" title="Wood">
						<img src="images/icon-wood.svg" alt="Wood">
					</div>
					<div class="card-number" id="wood-number">0</div>
				</li>
				<li class="navbar-btn">
					<div class="circle card-circle ore-color" data-toggle="tooltip" data-placement="top" title="Ore">
						<img src="images/icon-ore.svg" alt="Ore">
					</div>
					<div class="card-number" id="ore-number">0</div>
				</li>
				<li class="navbar-btn">
					<div class="circle card-circle wheat-color" data-toggle="tooltip" data-placement="top" title="Wheat">
						<img src="images/icon-wheat.svg" alt="Wheat">
					</div>
					<div class="card-number" id="wheat-number">0</div>
				</li>
				<li class="navbar-btn">
					<div class="circle card-circle sheep-color" data-toggle="tooltip" data-placement="top" title="Sheep">
						<img src="images/icon-sheep.svg" alt="Sheep">
					</div>
					<div class="card-number" id="sheep-number">0</div>
				</li>
			</ul>
			<!-- C&K Commodities (hidden by default) -->
			<ul class="nav navbar-nav navbar-left hidden" id="ck-commodities-container">
				<li class="navbar-btn" style="border-left: 2px solid #666; padding-left: 8px;">
					<div class="circle card-circle" style="background-color: #d4a574" data-toggle="tooltip" data-placement="top" title="Paper">
						<img src="images/icon-paper.svg" alt="Paper">
					</div>
					<div class="card-number" id="paper-number">0</div>
				</li>
				<li class="navbar-btn">
					<div class="circle card-circle" style="background-color: #c47ac0" data-toggle="tooltip" data-placement="top" title="Cloth">
						<img src="images/icon-cloth.svg" alt="Cloth">
					</div>
					<div class="card-number" id="cloth-number">0</div>
				</li>
				<li class="navbar-btn">
					<div class="circle card-circle" style="background-color: #ffd700" data-toggle="tooltip" data-placement="top" title="Coin">
						<img src="images/icon-coin.svg" alt="Coin">
					</div>
					<div class="card-number" id="coin-number">0</div>
				</li>
			</ul>
			<!-- Cursed Catan resources (hidden by default) -->
			<ul class="nav navbar-nav navbar-left hidden" id="cursed-resources-container">
				<li class="navbar-btn" style="border-left: 2px solid #666; padding-left: 8px;">
					<div class="circle card-circle coal-color" data-toggle="tooltip" data-placement="top" title="Coal">
						<img src="images/icon-coal.svg" alt="Coal">
					</div>
					<div class="card-number" id="coal-number">0</div>
				</li>
				<li class="navbar-btn">
					<div class="circle card-circle concrete-color" data-toggle="tooltip" data-placement="top" title="Concrete">
						<img src="images/icon-concrete.svg" alt="Concrete">
					</div>
					<div class="card-number" id="concrete-number">0</div>
				</li>
				<li class="navbar-btn">
					<div class="circle card-circle uranium-color" data-toggle="tooltip" data-placement="top" title="Uranium">
						<img src="images/icon-uranium.svg" alt="Uranium">
					</div>
					<div class="card-number" id="uranium-number">0</div>
				</li>
			</ul>
			<ul class="nav navbar-nav navbar-right" id="hand-dev-cards">
				<li class="navbar-btn">
					<div class="circle card-circle pointer" id="knight-btn">
						<div data-toggle="popover" data-trigger="hover" data-container="body" data-placement="top" title="Knight" data-content="When you play this card, you move the robber and steal a resource from the owner of an adjacent settlement or city.">
							<img src="images/icon-knight.svg" alt="Knight">
						</div>
					</div>
					<div class="card-number" id="knight-number">0</div>
				</li>
				<li class="navbar-btn">
					<div class="circle card-circle pointer" id="year-of-plenty-btn">
						<div data-toggle="popover" data-trigger="hover" data-container="body" data-placement="top" title="Year of Plenty" data-content="When you play this card, you can select 2 resources of your choice from the bank.">
							<img src="images/icon-year-of-plenty.svg" alt="Year of Plenty">
						</div>
					</div>
					<div class="card-number" id="year-of-plenty-number">0</div>
				</li>
				<li class="navbar-btn">
					<div class="circle card-circle pointer" id="monopoly-btn">
						<div data-toggle="popover" data-trigger="hover" data-container="body" data-placement="top" title="Monopoly" data-content="When you play this card, choose one type of resource. All other players must give you all their resource cards of that type.">
							<img src="images/icon-monopoly.svg" alt="Monopoly">
						</div>
					</div>
					<div class="card-number" id="monopoly-number">0</div>
				</li>
				<li class="navbar-btn">
					<div class="circle card-circle pointer" id="road-building-btn">
						<div data-toggle="popover" data-trigger="hover" data-container="body" data-placement="top" title="Road Building" data-content="When you play this card, you can build 2 roads free of charge.">
							<img src="images/icon-road-building.svg" alt="Road Building">
						</div>
					</div>
					<div class="card-number" id="road-building-number">0</div>
				</li>
				<li class="navbar-btn">
					<div class="circle card-circle" data-toggle="modal">
						<div data-toggle="popover" data-trigger="hover" data-container="body" data-placement="top" title="Victory Point" data-content="You obtain an extra Victory Point with this card, which will remain hidden to other players until the end of the game.">
							<img src="images/icon-victory-point.svg" alt="Victory Point">
						</div>
					</div>
					<div class="card-number" id="victory-point-number">0</div>
				</li>
			</ul>
            
			<!-- Cursed Catan development cards -->
			<div id="cursed-cards-panel" class="col-xs-12 cursed-card-option hidden">
				<button type="button" class="btn btn-link btn-xs" id="cursed-cards-toggle" title="Show or hide your Cursed cards" style="padding:0 4px 0 0;">&#9662;</button>
				<span class="cursed-panel-label">Cursed cards:</span>
				<span id="cursed-playable-cards"></span>
				<span id="cursed-held-cards"></span>
				<span class="cursed-panel-stat">Social credit: <strong id="social-credit-total">0</strong></span>
				<span class="cursed-panel-stat">Exodia: <strong id="exodia-progress">0/5</strong></span>
			</div>

			<!-- C&K Progress Cards -->
			<div id="ck-progress-cards-panel" class="col-xs-12 hidden" style="margin-top: 5px; padding: 5px; border-top: 1px solid #ddd;">
                <span style="font-weight: bold; margin-right: 5px;">Progress:</span>
                <span id="progress-cards-container"></span>
			</div>
		</div>
	</div>
	<div class="col-xs-3"></div>
</div>

<!-- Cursed Catan: shown while moving the robber if you hold a Spy Network -->
<div id="spy-network-option" class="hidden">
	<label><input type="checkbox" id="spy-network-toggle"> Use Spy Network (ignore fortresses)</label>
</div>

<!-- Cursed Catan: deploy starting forces at the start of the Great War -->
<div id="deploy-panel" class="hidden">
	<div><strong>Deploy your forces</strong> <span id="deploy-faction"></span></div>
	<div id="deploy-units"></div>
	<div class="text-muted" style="font-size:12px;">Pick a unit, then click a highlighted tile next to one of your buildings.</div>
	<div id="deploy-placed"></div>
	<button type="button" class="btn btn-default btn-xs" id="deploy-undo-btn">Undo</button>
	<button type="button" class="btn btn-primary btn-xs" id="deploy-confirm-btn" disabled>Confirm deployment</button>
</div>

<!-- Cursed Catan: choose a tile to strike with an Atomic Bomb -->
<div id="launch-panel" class="hidden">
	<div><strong>Atomic Bomb</strong>: click the tile to strike.</div>
	<button type="button" class="btn btn-default btn-xs" id="launch-cancel-btn">Cancel</button>
</div>

<!-- Cursed Catan: pay for a Research Point -->
<div class="modal fade" id="research-modal" tabindex="-1" role="dialog">
	<div class="modal-dialog" role="document">
		<div class="modal-content">
			<div class="modal-header">
				<button type="button" class="close" data-dismiss="modal" aria-label="Close"><span aria-hidden="true">&times;</span></button>
				<h4 class="modal-title">Research: <span id="research-node-name"></span></h4>
			</div>
			<div class="modal-body">
				<p>A Research Point costs <strong>3 resources of your choice</strong>.</p>
				<div id="research-pay-rows"></div>
				<p>Chosen: <strong id="research-pay-total">0</strong> / 3</p>
			</div>
			<div class="modal-footer">
				<button type="button" class="btn btn-default" data-dismiss="modal">Cancel</button>
				<button type="button" class="btn btn-primary" id="research-confirm-btn" disabled>Research</button>
			</div>
		</div>
	</div>
</div>

<!-- Cursed Catan: Great War actions (build units, move, entrench, fight) -->
<div id="war-actions" class="hidden">
	<div><button type="button" class="btn btn-link btn-xs" id="war-actions-toggle" title="Show or hide the war actions" style="padding:0 4px 0 0;">&#9662;</button><strong>War actions</strong> <span id="war-actions-faction"></span></div>
	<div id="war-mode-buttons">
		<button type="button" class="btn btn-default btn-xs war-mode-btn" data-mode="build">Build unit</button>
		<button type="button" class="btn btn-default btn-xs war-mode-btn" data-mode="move">Move</button>
		<button type="button" class="btn btn-default btn-xs war-mode-btn" data-mode="entrench">Entrench</button>
		<button type="button" class="btn btn-default btn-xs war-mode-btn" data-mode="fight">Fight</button>
		<button type="button" class="btn btn-link btn-xs" id="war-cancel-btn">Cancel</button>
	</div>
	<div id="war-hint" class="text-muted" style="font-size:12px; margin-top:4px;"></div>
	<div id="war-form" style="margin-top:4px;"></div>
</div>

<!-- Cursed Catan: choose which of your units are lost in a fight -->
<div class="modal fade" id="casualty-modal" tabindex="-1" role="dialog" data-backdrop="static" data-keyboard="false">
	<div class="modal-dialog" role="document">
		<div class="modal-content">
			<div class="modal-header">
				<h4 class="modal-title">Choose your casualties</h4>
			</div>
			<div class="modal-body">
				<p id="casualty-message"></p>
				<div id="casualty-rows"></div>
				<p>Chosen: <strong id="casualty-total">0</strong> / <span id="casualty-required">0</span></p>
				<label style="font-weight:normal;"><input type="checkbox" class="auto-casualties-toggle"> Always pick my casualties for me (cheapest first)</label>
			</div>
			<div class="modal-footer">
				<button type="button" class="btn btn-default" id="casualty-auto-btn">Pick for me</button>
				<button type="button" class="btn btn-primary" id="casualty-confirm-btn" disabled>Confirm</button>
			</div>
		</div>
	</div>
</div>

<!-- Cursed Catan: give cards to a player of your faction -->
<div class="modal fade" id="gift-modal" tabindex="-1" role="dialog">
	<div class="modal-dialog" role="document">
		<div class="modal-content">
			<div class="modal-header">
				<button type="button" class="close" data-dismiss="modal" aria-label="Close"><span aria-hidden="true">&times;</span></button>
				<h4 class="modal-title">Give cards to a teammate</h4>
			</div>
			<div class="modal-body">
				<p>Give to: <select id="gift-to" class="form-control" style="display:inline-block; width:auto;"></select></p>
				<div id="gift-rows"></div>
			</div>
			<div class="modal-footer">
				<button type="button" class="btn btn-default" data-dismiss="modal">Cancel</button>
				<button type="button" class="btn btn-primary" id="gift-confirm-btn" disabled>Give</button>
			</div>
		</div>
	</div>
</div>

<!-- Modals -->

<div class="modal fade" id="buy-dev-card-modal" tabindex="-1" role="dialog" aria-labelledby="buyDevCardLabel">
	<div class="modal-dialog" role="document">
		<div class="modal-content">
      		<div class="modal-header">
        		<button type="button" class="close" data-dismiss="modal" aria-label="Close"><span aria-hidden="true">&times;</span></button>
        		<h4 class="modal-title" id="buyDevCardLabel">Buy Development Card</h4>
      		</div>
      		<div class="modal-body">
       			<p>Are you sure you would like to buy a Development Card?</p>
       			<span>The cost is </span>
       			<strong>1 </strong>
       			<div class="circle inline-circle ore-color">
					<img src="images/icon-ore.svg" alt="Ore">
				</div>
				<strong>1 </strong> 
				<div class="circle inline-circle wheat-color">
					<img src="images/icon-wheat.svg" alt="Wheat">
				</div>
				<strong>1 </strong>
				<div class="circle inline-circle sheep-color">
					<img src="images/icon-sheep.svg" alt="Sheep">
				</div>
      		</div>
      		<div class="modal-footer">
        		<button type="button" class="btn btn-default" data-dismiss="modal">Cancel</button>
        		<button type="button" class="btn btn-primary" id="dev-card-buy-btn" data-dismiss="modal">Buy</button>
      		</div>
    	</div>
	</div>
</div>

<div class="modal fade" id="discard-modal" tabindex="-1" role="dialog" aria-labelledby="discardLabel" data-backdrop="static">
	<div class="modal-dialog" role="document">
		<div class="modal-content">
      		<div class="modal-header">
        		<h4 class="modal-title" id="discardLabel">Discard Cards</h4>
      		</div>
      		<div class="modal-body">
       			<p>A 7 was rolled! You must select <span id="num-resources-to-discard"></span> more resources to discard.</p>
       			<div class="text-center">
       				<div class="discard-resource-container">
		       			<div class="circle discard-circle brick-color">
							<img src="images/icon-brick.svg" alt="Brick">
						</div>
						<div class="text-center">
							<h5 class="discard-hand-number" id="discard-hand-number-brick"></h5>
				    		<input type="number" class="form-control discard-number" max="0" res="brick" data-toggle="tooltip" data-placement="bottom" title="Enter a negative value to discard." data-trigger="hover">
				    	</div>
				    </div>
				    <div class="discard-resource-container">
		       			<div class="circle discard-circle wood-color">
							<img src="images/icon-wood.svg" alt="Wood">
						</div>
						<div class="text-center">
							<h5 class="discard-hand-number" id="discard-hand-number-wood"></h5>
				    		<input type="number" class="form-control discard-number" max="0" res="wood" data-toggle="tooltip" data-placement="bottom" title="Enter a negative value to discard." data-trigger="hover">
				    	</div>
				    </div>
				    <div class="discard-resource-container">
		       			<div class="circle discard-circle ore-color">
							<img src="images/icon-ore.svg" alt="Ore">
						</div>
						<div class="text-center">
							<h5 class="discard-hand-number" id="discard-hand-number-ore"></h5>
				    		<input type="number" class="form-control discard-number" max="0" res="ore" data-toggle="tooltip" data-placement="bottom" title="Enter a negative value to discard." data-trigger="hover">
				    	</div>
				    </div>
				    <div class="discard-resource-container">
		       			<div class="circle discard-circle wheat-color">
							<img src="images/icon-wheat.svg" alt="Wheat">
						</div>
						<div class="text-center">
							<h5 class="discard-hand-number" id="discard-hand-number-wheat"></h5>
				    		<input type="number" class="form-control discard-number" max="0" res="wheat" data-toggle="tooltip" data-placement="bottom" title="Enter a negative value to discard." data-trigger="hover">
				    	</div>
				    </div>
				    <div class="discard-resource-container">
		       			<div class="circle discard-circle sheep-color">
							<img src="images/icon-sheep.svg" alt="Sheep">
						</div>
						<div class="text-center">
							<h5 class="discard-hand-number" id="discard-hand-number-sheep"></h5>
				    		<input type="number" class="form-control discard-number" max="0" res="sheep" data-toggle="tooltip" data-placement="bottom" title="Enter a negative value to discard." data-trigger="hover">
				    	</div>
				    </div>
			    </div>
			    <!-- C&K: Commodity discard inputs (hidden in base game) -->
			    <div class="text-center ck-discard-commodities" style="display:none; margin-top:10px;">
			    	<hr><p><strong>Commodities</strong></p>
			    	<div class="discard-resource-container">
		       			<div class="circle discard-circle" style="background-color:#e8d5b0;">
							<span style="font-weight:bold;font-size:14px;">P</span>
						</div>
						<div class="text-center">
							<h5 class="discard-hand-number" id="discard-hand-number-paper"></h5>
				    		<input type="number" class="form-control discard-number" max="0" res="paper" data-toggle="tooltip" data-placement="bottom" title="Enter a negative value to discard." data-trigger="hover">
				    	</div>
				    </div>
				    <div class="discard-resource-container">
		       			<div class="circle discard-circle" style="background-color:#d4a0c0;">
							<span style="font-weight:bold;font-size:14px;">C</span>
						</div>
						<div class="text-center">
							<h5 class="discard-hand-number" id="discard-hand-number-cloth"></h5>
				    		<input type="number" class="form-control discard-number" max="0" res="cloth" data-toggle="tooltip" data-placement="bottom" title="Enter a negative value to discard." data-trigger="hover">
				    	</div>
				    </div>
				    <div class="discard-resource-container">
		       			<div class="circle discard-circle" style="background-color:#c0c0c0;">
							<span style="font-weight:bold;font-size:14px;">$</span>
						</div>
						<div class="text-center">
							<h5 class="discard-hand-number" id="discard-hand-number-coin"></h5>
				    		<input type="number" class="form-control discard-number" max="0" res="coin" data-toggle="tooltip" data-placement="bottom" title="Enter a negative value to discard." data-trigger="hover">
				    	</div>
				    </div>
			    </div>
			    <!-- Cursed Catan: extra resource discard inputs (hidden in other modes) -->
			    <div class="text-center cursed-discard-resources" style="display:none; margin-top:10px;">
			    	<hr><p><strong>Cursed resources</strong></p>
				    <div class="discard-resource-container">
		       			<div class="circle discard-circle coal-color">
							<img src="images/icon-coal.svg" alt="Coal">
						</div>
						<div class="text-center">
							<h5 class="discard-hand-number" id="discard-hand-number-coal"></h5>
				    		<input type="number" class="form-control discard-number" max="0" res="coal" data-toggle="tooltip" data-placement="bottom" title="Enter a negative value to discard." data-trigger="hover">
				    	</div>
				    </div>
				    <div class="discard-resource-container">
		       			<div class="circle discard-circle concrete-color">
							<img src="images/icon-concrete.svg" alt="Concrete">
						</div>
						<div class="text-center">
							<h5 class="discard-hand-number" id="discard-hand-number-concrete"></h5>
				    		<input type="number" class="form-control discard-number" max="0" res="concrete" data-toggle="tooltip" data-placement="bottom" title="Enter a negative value to discard." data-trigger="hover">
				    	</div>
				    </div>
				    <div class="discard-resource-container">
		       			<div class="circle discard-circle uranium-color">
							<img src="images/icon-uranium.svg" alt="Uranium">
						</div>
						<div class="text-center">
							<h5 class="discard-hand-number" id="discard-hand-number-uranium"></h5>
				    		<input type="number" class="form-control discard-number" max="0" res="uranium" data-toggle="tooltip" data-placement="bottom" title="Enter a negative value to discard." data-trigger="hover">
				    	</div>
				    </div>
			    </div>
      		</div>
      		<div class="modal-footer">
        		<button type="button" class="btn btn-primary" id="discard-btn" disabled="disabled">Discard</button>
      		</div>
    	</div>
	</div>
</div>

<div class="modal fade" id="year-of-plenty-modal" tabindex="-1" role="dialog" aria-labelledby="yearOfPlentyLabel">
	<div class="modal-dialog" role="document">
		<div class="modal-content">
      		<div class="modal-header">
        		<button type="button" class="close" data-dismiss="modal" aria-label="Close"><span aria-hidden="true">&times;</span></button>
        		<h4 class="modal-title" id="yearOfPlentyLabel">Play Year of Plenty</h4>
      		</div>
      		<div class="modal-body">
       			<p>Choose any two resources to add to your hand. You can choose two of the same resource.</p>
       			<div class="text-center">
       				<div class="yop-resource-container">
		       			<div class="circle yop-circle brick-color">
							<img src="images/icon-brick.svg" alt="Brick">
						</div>
						<div class="text-center">
				    		<input type="number" class="form-control yop-number" min="0" max="2" res="brick">
				    	</div>
				    </div>
				    <div class="yop-resource-container">
		       			<div class="circle yop-circle wood-color">
							<img src="images/icon-wood.svg" alt="Wood">
						</div>
						<div class="text-center">
				    		<input type="number" class="form-control yop-number" min="0" max="2" res="wood">
				    	</div>
				    </div>
				    <div class="yop-resource-container">
		       			<div class="circle yop-circle ore-color">
							<img src="images/icon-ore.svg" alt="Ore">
						</div>
						<div class="text-center">
				    		<input type="number" class="form-control yop-number" min="0" max="2" res="ore">
				    	</div>
				    </div>
				    <div class="yop-resource-container">
		       			<div class="circle yop-circle wheat-color">
							<img src="images/icon-wheat.svg" alt="Wheat">
						</div>
						<div class="text-center">
				    		<input type="number" class="form-control yop-number" min="0" max="2" res="wheat">
				    	</div>
				    </div>
				    <div class="yop-resource-container">
		       			<div class="circle yop-circle sheep-color">
							<img src="images/icon-sheep.svg" alt="Sheep">
						</div>
						<div class="text-center">
				    		<input type="number" class="form-control yop-number" min="0" max="2" res="sheep">
				    	</div>
				    </div>
				    <div class="yop-resource-container cursed-trade-option hidden">
		       			<div class="circle yop-circle coal-color">
							<img src="images/icon-coal.svg" alt="Coal">
						</div>
						<div class="text-center">
				    		<input type="number" class="form-control yop-number" min="0" max="2" res="coal">
				    	</div>
				    </div>
				    <div class="yop-resource-container cursed-trade-option hidden">
		       			<div class="circle yop-circle concrete-color">
							<img src="images/icon-concrete.svg" alt="Concrete">
						</div>
						<div class="text-center">
				    		<input type="number" class="form-control yop-number" min="0" max="2" res="concrete">
				    	</div>
				    </div>
			    </div>
      		</div>
      		<div class="modal-footer">
        		<button type="button" class="btn btn-default" data-dismiss="modal">Cancel</button>
        		<button type="button" class="btn btn-primary" id="play-yop-btn" disabled="disabled">Play Year of Plenty</button>
      		</div>
    	</div>
	</div>
</div>

<div class="modal fade" id="monopoly-modal" tabindex="-1" role="dialog" aria-labelledby="myMonopolyLabel">
	<div class="modal-dialog" role="document">
		<div class="modal-content">
      		<div class="modal-header">
        		<button type="button" class="close" data-dismiss="modal" aria-label="Close"><span aria-hidden="true">&times;</span></button>
        		<h4 class="modal-title" id="myMonopolyLabel">Play Monopoly</h4>
      		</div>
      		<div class="modal-body">
       			<p>Choose a type of resource. All other players must give you all their resource cards of that type.</p>
       			<div class="text-center">
       				<div class="circle monopoly-circle-container" res="brick">
	      				<div class="circle monopoly-circle brick-color pointer">
							<img src="images/icon-brick.svg" alt="Brick">
						</div>
					</div>
					<div class="circle monopoly-circle-container" res="wood">
	      				<div class="circle monopoly-circle wood-color pointer">
							<img src="images/icon-wood.svg" alt="Wood">
						</div>
					</div>
					<div class="circle monopoly-circle-container" res="ore">
	      				<div class="circle monopoly-circle ore-color pointer">
							<img src="images/icon-ore.svg" alt="Ore">
						</div>
					</div>
					<div class="circle monopoly-circle-container" res="wheat">
	      				<div class="circle monopoly-circle wheat-color pointer">
							<img src="images/icon-wheat.svg" alt="Wheat">
						</div>
					</div>
					<div class="circle monopoly-circle-container" res="sheep">
	      				<div class="circle monopoly-circle sheep-color pointer">
							<img src="images/icon-sheep.svg" alt="Sheep">
						</div>
					</div>
					<div class="circle monopoly-circle-container cursed-trade-option hidden" res="coal">
	      				<div class="circle monopoly-circle coal-color pointer">
							<img src="images/icon-coal.svg" alt="Coal">
						</div>
					</div>
					<div class="circle monopoly-circle-container cursed-trade-option hidden" res="concrete">
	      				<div class="circle monopoly-circle concrete-color pointer">
							<img src="images/icon-concrete.svg" alt="Concrete">
						</div>
					</div>
      			</div>
      		</div>
      		<div class="modal-footer">
        		<button type="button" class="btn btn-default" data-dismiss="modal">Cancel</button>
        		<button type="button" class="btn btn-primary" id="play-monopoly-btn">Play Monopoly</button>
      		</div>
    	</div>
	</div>
</div>

<div class="modal fade" id="take-card-modal" tabindex="-1" role="dialog" aria-labelledby="takeCardLabel" data-backdrop="static">
	<div class="modal-dialog" role="document">
		<div class="modal-content">
      		<div class="modal-header">
        		<h4 class="modal-title" id="takeCardLabel">Steal a Resource</h4>
      		</div>
      		<div class="modal-body">
       			<p>Choose a player to steal a random resource from.</p>
       			<div class="text-center btn-group" id="take-card-players-list" data-toggle="buttons"></div>
      		</div>
      		<div class="modal-footer">
        		<button type="button" class="btn btn-primary" id="take-card-btn" disabled="disabled">Steal Card</button>
      		</div>
    	</div>
	</div>
</div>

<div class="modal fade" id="welcome-modal" tabindex="-1" role="dialog" aria-labelledby="welcomeLabel" data-backdrop="static">
	<div class="modal-dialog" role="document">
		<div class="modal-content">
      		<div class="modal-header">
        		<h4 class="modal-title" id="welcomeLabel">Welcome to Settlers of Catan</h4>
      		</div>
      		<div class="modal-body">
      			<p id="dynamic-rates-welcome-message"></p>
       			<p>The game is about to begin. The turn order is shown below:</p>
       			<ol id="welcome-turn-order-container"></ol>
      		</div>
      		<div class="modal-footer">
        		<button type="button" id="welcome-start-btn" class="btn btn-success" data-dismiss="modal">Ready</button>
      		</div>
    	</div>
	</div>
</div>

<div class="modal fade" id="roll-dice-modal" tabindex="-1" role="dialog" aria-labelledby="rollDiceLabel" data-backdrop="static">
	<div class="modal-dialog modal-sm" role="document">
		<div class="modal-content">
      		<div class="modal-header text-center">
        		<h4 class="modal-title" id="rollDiceLabel">Please Roll the Dice</h4>
      		</div>
      		<div class="modal-footer modal-footer-center">
        		<button type="button" id="roll-dice-btn" class="btn btn-success" data-dismiss="modal">Roll Dice</button>
      		</div>
    	</div>
	</div>
</div>

<div class="modal fade" id="knight-or-dice-modal" tabindex="-1" role="dialog" aria-labelledby="knightOrDiceLabel" data-backdrop="static">
	<div class="modal-dialog modal-sm" role="document">
		<div class="modal-content">
      		<div class="modal-header text-center">
        		<h4 class="modal-title" id="knightOrDiceLabel">Choose How To Start Your Turn</h4>
      		</div>
      		<div class="modal-footer modal-footer-center">
        		<button type="button" id="knight-dice-roll-dice-btn" class="btn btn-success" data-dismiss="modal">Roll Dice</button>
        		<button type="button" id="knight-dice-play-knight-btn" class="btn btn-primary" data-dismiss="modal">Play Knight</button>
      		</div>
    	</div>
	</div>
</div>

<div class="modal fade" id="disconnected-user-modal" tabindex="-1" role="dialog" aria-labelledby="diconnectedUserLabel" data-backdrop="static">
	<div class="modal-dialog" role="document">
		<div class="modal-content">
      		<div class="modal-header">
        		<h4 class="modal-title" id="diconnectedUserLabel">Disconnected User</h4>
      		</div>
      		<div class="modal-body">
       			<p><span id="disconnected-user-name"></span> has disconnected from the game. The game will exit in <span id="disconnected-user-time"></span> seconds unless this user reconnects.</p>
      		</div>
      		<div class="modal-footer">
        		<button type="button" class="btn btn-danger leave-game-btn" data-dismiss="modal">Exit Game</button>
      		</div>
    	</div>
	</div>
</div>

<div class="modal fade" id="review-trade-modal" tabindex="-1" role="dialog" aria-labelledby="reviewTradeLabel" data-backdrop="static">
	<div class="modal-dialog" role="document">
		<div class="modal-content">
      		<div class="modal-header">
        		<h4 class="modal-title" id="reviewTradeLabel">Review Trade Proposal</h4>
      		</div>
      		<div class="modal-body">
      			<div class="row">
      				<div class="col-xs-6">
		      			<h5>Resources to Give:</h5>
		       			<div id="review-to-give-container">
		       				<p class="review-to-give-list-item hidden" res="brick"><strong class="review-trade-number"></strong><span class="inline-trade-icon circle brick-color"><img src="images/icon-brick.svg" alt="Brick"></span></p>
				    		<p class="review-to-give-list-item hidden" res="wood"><strong class="review-trade-number"></strong><span class="inline-trade-icon circle wood-color"><img src="images/icon-wood.svg" alt="Wood"></span></p>
				    		<p class="review-to-give-list-item hidden" res="ore"><strong class="review-trade-number"></strong><span class="inline-trade-icon circle ore-color"><img src="images/icon-ore.svg" alt="Ore"></span></p>
				    		<p class="review-to-give-list-item hidden" res="wheat"><strong class="review-trade-number"></strong><span class="inline-trade-icon circle wheat-color"><img src="images/icon-wheat.svg" alt="Wheat"></span></p>
				    		<p class="review-to-give-list-item hidden" res="sheep"><strong class="review-trade-number"></strong><span class="inline-trade-icon circle sheep-color"><img src="images/icon-sheep.svg" alt="Sheep"></span></p>
				    		<p class="review-to-give-list-item hidden" res="coal"><strong class="review-trade-number"></strong><span class="inline-trade-icon circle coal-color"><img src="images/icon-coal.svg" alt="Coal"></span></p>
				    		<p class="review-to-give-list-item hidden" res="concrete"><strong class="review-trade-number"></strong><span class="inline-trade-icon circle concrete-color"><img src="images/icon-concrete.svg" alt="Concrete"></span></p>
				    		<p class="review-to-give-list-item hidden" res="uranium"><strong class="review-trade-number"></strong><span class="inline-trade-icon circle uranium-color"><img src="images/icon-uranium.svg" alt="Uranium"></span></p>
		       			</div>
		       		</div>
		       		<div class="col-xs-6">
		       			<h5>Resources to Receive:</h5>
		       			<div id="review-to-get-container">
		       				<p class="review-to-get-list-item hidden" res="brick"><strong class="review-trade-number"></strong><span class="inline-trade-icon circle brick-color"><img src="images/icon-brick.svg" alt="Brick"></span></p>
				    		<p class="review-to-get-list-item hidden" res="wood"><strong class="review-trade-number"></strong><span class="inline-trade-icon circle wood-color"><img src="images/icon-wood.svg" alt="Wood"></span></p>
				    		<p class="review-to-get-list-item hidden" res="ore"><strong class="review-trade-number"></strong><span class="inline-trade-icon circle ore-color"><img src="images/icon-ore.svg" alt="Ore"></span></p>
				    		<p class="review-to-get-list-item hidden" res="wheat"><strong class="review-trade-number"></strong><span class="inline-trade-icon circle wheat-color"><img src="images/icon-wheat.svg" alt="Wheat"></span></p>
				    		<p class="review-to-get-list-item hidden" res="sheep"><strong class="review-trade-number"></strong><span class="inline-trade-icon circle sheep-color"><img src="images/icon-sheep.svg" alt="Sheep"></span></p>
				    		<p class="review-to-get-list-item hidden" res="coal"><strong class="review-trade-number"></strong><span class="inline-trade-icon circle coal-color"><img src="images/icon-coal.svg" alt="Coal"></span></p>
				    		<p class="review-to-get-list-item hidden" res="concrete"><strong class="review-trade-number"></strong><span class="inline-trade-icon circle concrete-color"><img src="images/icon-concrete.svg" alt="Concrete"></span></p>
				    		<p class="review-to-get-list-item hidden" res="uranium"><strong class="review-trade-number"></strong><span class="inline-trade-icon circle uranium-color"><img src="images/icon-uranium.svg" alt="Uranium"></span></p>
		       			</div>
		       		</div>
		       	</div>
      		</div>
      		<div class="modal-footer">
        		<button type="button" id="review-trade-accept-btn" class="btn btn-success" data-dismiss="modal">Accept Trade</button>
        		<button type="button" id="review-trade-reject-btn" class="btn btn-danger" data-dismiss="modal">Decline Trade</button>
      		</div>
    	</div>
	</div>
</div>

<div class="modal fade" id="trade-responses-modal" tabindex="-1" role="dialog" aria-labelledby="tradeResponsesLabel" data-backdrop="static">
	<div class="modal-dialog" role="document">
		<div class="modal-content">
      		<div class="modal-header">
        		<h4 class="modal-title" id="tradeResponsesLabel">Trade Responses</h4>
      		</div>
      		<div class="modal-body">
      			<div class="row">
      				<div class="col-xs-6">
      				    <h5>Resources to Give:</h5>
		       			<div id="trade-responses-to-give-container">
		       				<p class="trade-responses-to-give-list-item hidden" res="brick"><strong class="trade-responses-trade-number"></strong><span class="inline-trade-icon circle brick-color"><img src="images/icon-brick.svg" alt="Brick"></span></p>
				    		<p class="trade-responses-to-give-list-item hidden" res="wood"><strong class="trade-responses-trade-number"></strong><span class="inline-trade-icon circle wood-color"><img src="images/icon-wood.svg" alt="Wood"></span></p>
				    		<p class="trade-responses-to-give-list-item hidden" res="ore"><strong class="trade-responses-trade-number"></strong><span class="inline-trade-icon circle ore-color"><img src="images/icon-ore.svg" alt="Ore"></span></p>
				    		<p class="trade-responses-to-give-list-item hidden" res="wheat"><strong class="trade-responses-trade-number"></strong><span class="inline-trade-icon circle wheat-color"><img src="images/icon-wheat.svg" alt="Wheat"></span></p>
				    		<p class="trade-responses-to-give-list-item hidden" res="sheep"><strong class="trade-responses-trade-number"></strong><span class="inline-trade-icon circle sheep-color"><img src="images/icon-sheep.svg" alt="Sheep"></span></p>
				    		<p class="trade-responses-to-give-list-item hidden" res="coal"><strong class="trade-responses-trade-number"></strong><span class="inline-trade-icon circle coal-color"><img src="images/icon-coal.svg" alt="Coal"></span></p>
				    		<p class="trade-responses-to-give-list-item hidden" res="concrete"><strong class="trade-responses-trade-number"></strong><span class="inline-trade-icon circle concrete-color"><img src="images/icon-concrete.svg" alt="Concrete"></span></p>
				    		<p class="trade-responses-to-give-list-item hidden" res="uranium"><strong class="trade-responses-trade-number"></strong><span class="inline-trade-icon circle uranium-color"><img src="images/icon-uranium.svg" alt="Uranium"></span></p>
		       			</div>
		       		</div>
	       			<div class="col-xs-6">
		       			<h5>Resources to Receive:</h5>
		       			<div id="trade-responses-to-get-container">
		       				<p class="trade-responses-to-get-list-item hidden" res="brick"><strong class="trade-responses-trade-number"></strong><span class="inline-trade-icon circle brick-color"><img src="images/icon-brick.svg" alt="Brick"></span></p>
				    		<p class="trade-responses-to-get-list-item hidden" res="wood"><strong class="trade-responses-trade-number"></strong><span class="inline-trade-icon circle wood-color"><img src="images/icon-wood.svg" alt="Wood"></span></p>
				    		<p class="trade-responses-to-get-list-item hidden" res="ore"><strong class="trade-responses-trade-number"></strong><span class="inline-trade-icon circle ore-color"><img src="images/icon-ore.svg" alt="Ore"></span></p>
				    		<p class="trade-responses-to-get-list-item hidden" res="wheat"><strong class="trade-responses-trade-number"></strong><span class="inline-trade-icon circle wheat-color"><img src="images/icon-wheat.svg" alt="Wheat"></span></p>
				    		<p class="trade-responses-to-get-list-item hidden" res="sheep"><strong class="trade-responses-trade-number"></strong><span class="inline-trade-icon circle sheep-color"><img src="images/icon-sheep.svg" alt="Sheep"></span></p>
				    		<p class="trade-responses-to-get-list-item hidden" res="coal"><strong class="trade-responses-trade-number"></strong><span class="inline-trade-icon circle coal-color"><img src="images/icon-coal.svg" alt="Coal"></span></p>
				    		<p class="trade-responses-to-get-list-item hidden" res="concrete"><strong class="trade-responses-trade-number"></strong><span class="inline-trade-icon circle concrete-color"><img src="images/icon-concrete.svg" alt="Concrete"></span></p>
				    		<p class="trade-responses-to-get-list-item hidden" res="uranium"><strong class="trade-responses-trade-number"></strong><span class="inline-trade-icon circle uranium-color"><img src="images/icon-uranium.svg" alt="Uranium"></span></p>
		       			</div>
		       		</div>
	       		</div>
       			<h5>Player Responses:</h5>
       			<div id="trade-responses-players-container"></div>
      		</div>
      		<div class="modal-footer">
        		<button type="button" id="trade-responses-cancel-trade-btn" class="btn btn-danger">Cancel Trade</button>
      		</div>
    	</div>
	</div>
</div>

<div class="modal fade" id="winner-modal" tabindex="-1" role="dialog" aria-labelledby="winnerLabel" data-backdrop="static">
	<div class="modal-dialog" role="document">
		<div class="modal-content">
      		<div class="modal-header">
        		<h4 class="modal-title" id="winnerLabel"></h4>
      		</div>
      		<div class="modal-body"></div>
      		<div class="modal-footer">
        		<button type="button" id="return-home-btn" class="btn btn-success" data-dismiss="modal">Return Home</button>
      		</div>
    	</div>
	</div>
</div>

<div class="modal fade" id="exit-game-modal" tabindex="-1" role="dialog" aria-labelledby="exitGameLabel" data-backdrop="static">
	<div class="modal-dialog" role="document">
		<div class="modal-content">
      		<div class="modal-header">
        		<h4 class="modal-title" id="exitGameLabel">Exit Game</h4>
      		</div>
      		<div class="modal-body">Would you like to exit the game? You will be returned to the game select screen.</div>
      		<div class="modal-footer">
      			<button type="button" class="btn btn-default" data-dismiss="modal">Close</button>
        		<button type="button" class="leave-game-btn btn btn-danger" data-dismiss="modal">Exit Game</button>
      		</div>
    	</div>
	</div>
</div>

<div class="modal fade" id="full-game-modal" tabindex="-1" role="dialog" aria-labelledby="fullGameModal" data-backdrop="static">
	<div class="modal-dialog" role="document">
		<div class="modal-content">
      		<div class="modal-header">
        		<h4 class="modal-title" id="exitGameLabel">Full Game!</h4>
      		</div>
      		<div class="modal-body">Sorry! This game is full.</div>
      		<div class="modal-footer">
        		<button type="button" id="accept-full-game-btn" class="btn btn-success" data-dismiss="modal">Find another game!</button>
      		</div>
    	</div>
	</div>
</div>

<div class="modal fade" id="stats-modal" tabindex="-1" role="dialog" aria-labelledby="statsModal">
	<div class="modal-dialog" role="document">
		<div class="modal-content">
      		<div class="modal-header">
        		<h4 class="modal-title" id="statsModal">Roll Distribution</h4>
      		</div>
      		<div class="modal-body text-center">
      			<div class="ct-chart ct-perfect-fourth"></div>
      		</div>
      		<div class="modal-footer">
      			<button type="button" class="btn btn-default" data-dismiss="modal">Close</button>
      		</div>
    	</div>
	</div>
</div>

<div class="modal fade" id="duplicate-tab-modal" tabindex="-1" role="dialog" aria-labelledby="duplicateTabLabel" data-backdrop="static">
	<div class="modal-dialog" role="document">
		<div class="modal-content">
      		<div class="modal-header">
        		<h4 class="modal-title" id="duplicateTabLabel">Multiple Tabs Open</h4>
      		</div>
      		<div class="modal-body">
      			<p>We noticed that you already have an open tab with an active Catan game. The same game of Catan will not work across multiple tabs, please exit this tab and continue the game in your other active tab.</p>
      		</div>
    	</div>
	</div>
</div>
		    	
<div class="modal fade" id="message-history-modal" tabindex="-1" role="dialog" aria-labelledby="messageHistoryLabel">
	<div class="modal-dialog" role="document">
		<div class="modal-content">
      		<div class="modal-header">
        		<h4 class="modal-title" id="messageHistoryLabel">Message History</h4>
      		</div>
      		<div class="modal-body text-center">
      			<div id="message-history-container">
		    		<ul id="message-history-list" class="list-group"></ul>
		    	</div>
      		</div>
      		<div class="modal-footer">
      			<button type="button" class="btn btn-default" data-dismiss="modal">Close</button>
      		</div>
    	</div>
	</div>
</div>

<div class="modal fade" id="user-exited-modal" tabindex="-1" role="dialog" aria-labelledby="userExitedLabel" data-backdrop="static">
	<div class="modal-dialog" role="document">
		<div class="modal-content">
      		<div class="modal-header">
        		<h4 class="modal-title" id="userExitedLabel">User Exited Game</h4>
      		</div>
      		<div class="modal-body">
      			<p><span id="user-exited-name"></span> exited the game. Please return home and start a new game.</p>
      		</div>
      		<div class="modal-footer">
      			<button type="button" class="btn btn-danger" data-dismiss="modal" id="user-exited-go-home-btn">Return Home</button>
      		</div>
    	</div>
	</div>
</div>

</#assign>
<#include "main.ftl">
<script src="js/player.js"></script>
<script src="js/tile.js"></script>
<script src="js/intersection.js"></script>
<script src="js/path.js"></script>
<script src="js/board.js"></script>
<script src="js/websocket.js"></script>
<script src="js/main.js"></script>
<script src="js/chartist.min.js"></script>
<script src="js/moment.min.js"></script>

