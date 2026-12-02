import mongoose, { isValidObjectId } from "mongoose";
import { User } from "../models/user.model.js";
import { Subscription } from "../models/subscription.model.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";

const toggleSubscription = asyncHandler(async (req, res) => {
  const { channelId } = req.params;
  // TODO: toggle subscription
  /* 
    1.First verify if channeId is given or not
    2. check if it is right or wrong
    3. save the subscribe or unsubscribe toogle in the database
    */
  if (!channelId.trim()) {
    throw new ApiError(400, "Channel Id missing");
  }
  const channel = await User.findOne(channelId);

  if (!channel) {
    throw new ApiError(400, "Channel not found");
  }

  if (channel.isSubscribed) {
    channel.isSubscribed = false;
  } else {
    channel.isSubscribed = true;
  }

  await channel.save({ validation: false });

  return res
    .status(200)
    .json(
      new ApiResponse(
        200,
        channel,
        `user ${
          channel.isSubscribed ? "subscribed" : "unsubscribed"
        } the channel`
      )
    );
});

// controller to return subscriber list of a channel
const getUserChannelSubscribers = asyncHandler(async (req, res) => {
  /*
    1. check is channelid is missing or not
    2. check if channel exists?
    3. make pipeline where we return subscribers
    */
  const { channelId } = req.params;
  if (!channelId) {
    throw new ApiError(400, "Channel Id is missing");
  }
  // const channel=await User.findOne(channelId)
  // if(!channel){
  //     throw new ApiError(400,'Channel not found')
  // }
  const subscribers = await User.aggregate([
    {
      $match: {
        username: channelId?.toLowerCase(),
      },
    },
    {
      $lookup: {
        from: "subscriptions",
        localField: "_id",
        foreignField: "channel",
        as: "subscribers",
      },
    },
  ]);
  return res
    .status(200)
    .json(
      new ApiResponse(
        200,
        "Subscribers:",
        subscribers[0].subscribers,
        "Fetched channel subscribers successfully"
      )
    );
});

// controller to return channel list to which user has subscribed
const getSubscribedChannels = asyncHandler(async (req, res) => {
  /*
    1. subscriberId is missing or not
    2. if it exist or not
    3. make aggregation pipeline and get the list of channels user subscribed to
    4. return that in response
    */
  const { subscriberId } = req.params;
  if (!subscriberId) {
    throw new ApiError(400, "subscriber id missing");
  }
  const channelSubscriberTo = await User.aggregate([
    {
      $match: {
        username: subscriberId?.toLowerCase(),
      },
    },
    {
        $lookup:{
            from:'subscriptions',
            localField:'_id',
            foreignField:'channel',
            as:'channelSubscriberedTo'
        }
    },
  ]);
  return res.status(200).json(new ApiResponse(200,channelSubscriberTo[0].channelSubscriberedTo,'Fetched channel list successfully'))
});

export { toggleSubscription, getUserChannelSubscribers, getSubscribedChannels };
