#import <Foundation/Foundation.h>
NS_ASSUME_NONNULL_BEGIN
/// AVFoundation reports bad settings with Objective-C exceptions, which Swift cannot catch.
@interface ObjCTry : NSObject
+ (nullable NSString *)run:(NS_NOESCAPE void (^)(void))block;
@end
NS_ASSUME_NONNULL_END
