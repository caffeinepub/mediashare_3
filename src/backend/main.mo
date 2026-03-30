import Array "mo:core/Array";
import Int "mo:core/Int";
import Time "mo:core/Time";
import Map "mo:core/Map";
import Order "mo:core/Order";
import Nat32 "mo:core/Nat32";
import Text "mo:core/Text";
import Iter "mo:core/Iter";
import Runtime "mo:core/Runtime";
import Storage "blob-storage/Storage";
import MixinStorage "blob-storage/Mixin";
import Principal "mo:core/Principal";
import AccessControl "authorization/access-control";
import MixinAuthorization "authorization/MixinAuthorization";

actor {
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);
  include MixinStorage();

  type Admin = {
    principal : Principal;
    email : Text;
  };

  module Admin {
    public func compare(a1 : Admin, a2 : Admin) : Order.Order {
      switch (Text.compare(a1.email, a2.email)) {
        case (#equal) { Principal.compare(a1.principal, a2.principal) };
        case (order) { order };
      };
    };
  };

  type MediaType = {
    #image;
    #video;
  };

  module MediaType {
    public func compare(type1 : MediaType, type2 : MediaType) : Order.Order {
      switch (type1, type2) {
        case (#image, #video) { #less };
        case (#video, #image) { #greater };
        case (_) { #equal };
      };
    };
  };

  type MediaPost = {
    id : Nat32;
    title : Text;
    uploader : Text;
    timestamp : Time.Time;
    mediaType : MediaType;
    blobReference : Storage.ExternalBlob;
  };

  module MediaPost {
    public func compare(mediaPost1 : MediaPost, mediaPost2 : MediaPost) : Order.Order {
      Nat32.compare(mediaPost1.id, mediaPost2.id);
    };
    public func compareByTimestamp(mediaPost1 : MediaPost, mediaPost2 : MediaPost) : Order.Order {
      Int.compare(mediaPost1.timestamp, mediaPost2.timestamp);
    };
  };

  let mediaStore = Map.empty<Nat32, MediaPost>();
  let adminEmail : Text = "dogj2521@gmail.com";
  var nextId = 1;
  var adminInitialized : Bool = false;

  public shared ({ caller }) func setAdmin() : async () {
    // Allow first-time initialization by anyone, then only by existing admins
    if (adminInitialized) {
      if (not AccessControl.isAdmin(accessControlState, caller)) {
        Runtime.trap("Only admins can set admin role");
      };
    } else {
      // First time setup - mark as initialized
      adminInitialized := true;
    };
    AccessControl.assignRole(accessControlState, caller, caller, #admin);
  };

  func createMediaPost(title : Text, uploader : Text, mediaType : MediaType, blobReference : Storage.ExternalBlob) : MediaPost {
    let post = {
      id = Nat32.fromNat(nextId);
      title;
      uploader = if (uploader != "") { uploader } else { "Anonymous" };
      timestamp = Time.now();
      mediaType;
      blobReference;
    };
    nextId += 1;
    post;
  };

  public shared ({ caller }) func addMediaPost(title : Text, uploader : Text, mediaType : MediaType, blobReference : Storage.ExternalBlob) : async Nat32 {
    // No authorization check - anyone including guests can upload media
    let post = createMediaPost(title, uploader, mediaType, blobReference);
    mediaStore.add(post.id, post);
    post.id;
  };

  public query ({ caller }) func getAllMediaPosts() : async [MediaPost] {
    // No authorization check - anyone including guests can browse media
    mediaStore.values().toArray().sort(MediaPost.compareByTimestamp);
  };

  public shared ({ caller }) func deleteMediaPost(mediaId : Nat32) : async () {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Only admins can delete media posts");
    };
    if (not mediaStore.containsKey(mediaId)) {
      Runtime.trap("Media post does not exist");
    };
    mediaStore.remove(mediaId);
  };

  public query ({ caller }) func isAdmin() : async Bool {
    AccessControl.isAdmin(accessControlState, caller);
  };
};
